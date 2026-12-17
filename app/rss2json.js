import 'xss/dist/xss.min.js';

const sanitize = html => window.filterXSS(html || '', {stripIgnoreTag: true, stripIgnoreTagBody: ['script', 'style']});

const articleId = async key => crypto.subtle
  ? new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(key))).toBase64().slice(0, 6)
  : key;

const article = async (item, feed, url) => {
  const href = item.link || feed?.link || url;
  if (!URL.canParse(href, url)) return;
  const link = new URL(href, url);
  if (link.protocol !== 'http:' && link.protocol !== 'https:') return;
  const date = (item.pubDate || '').replace(/^(\d{4}-\d\d-\d\d) (\d\d:\d\d:\d\d)$/, '$1T$2Z');
  return {
    author: item.author || feed?.author || feed?.title,
    title: sanitize(item.title),
    link: link.href,
    date: Date.parse(date) || 0,
    id: await articleId(item.link || JSON.stringify([url, item.guid || [item.title, date]])),
    content: sanitize(item.content || item.description)
  };
};

export default async ({status, message, items = [], feed}, url) => {
  if (status !== 'ok') throw new Error(message || `Could not load ${url}`);
  return (await Promise.all(items.map(item => article(item, feed, url)))).filter(Boolean);
};

export function feedXML(xml) {
  const doc = new DOMParser().parseFromString(xml, 'application/xml');
  if (doc.querySelector('parsererror') || !doc.querySelector('channel,feed')) throw new Error('Invalid feed');
  const text = (node, sel) => node.querySelector(sel)?.textContent || '';
  const items = Array.from(doc.querySelectorAll('item,entry'), node => ({
    title: text(node, 'title'),
    link: node.querySelector('link[rel="alternate"],link:not([rel])')?.getAttribute('href') || text(node, 'link'),
    author: text(node, 'author name') || text(node, 'author,creator'),
    guid: text(node, 'id,guid'),
    pubDate: text(node, 'pubDate,published') || text(node, 'updated,date'),
    content: text(node, 'encoded,content') || text(node, 'description,summary')
  }));
  return {status: 'ok', feed: {title: text(doc, 'title')}, items};
}