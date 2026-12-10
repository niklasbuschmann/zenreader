import 'xss/dist/xss.min.js';

const sanitize = html => window.filterXSS(html || '', {
  stripIgnoreTag: true,
  stripIgnoreTagBody: ['script', 'style']
});

const articleId = async key => {
  if (!crypto.subtle) return key;
  const hash = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(key));
  return btoa(String.fromCharCode(...new Uint8Array(hash))).slice(0, 6);
};

const article = async (item, feed, url) => {
  const href = item.link || feed.link || url;
  if (!URL.canParse(href, url)) return;
  const link = new URL(href, url);
  if (!['http:', 'https:'].includes(link.protocol)) return;
  const date = (item.pubDate || '').replace(/^(\d{4}-\d\d-\d\d) (\d\d:\d\d:\d\d)$/, '$1T$2Z');
  return {
    author: item.author || feed.author || feed.title,
    title: sanitize(item.title),
    link: link.href,
    date: Date.parse(date) || 0,
    id: await articleId(item.link || JSON.stringify([url, item.guid || [item.title, date]])),
    content: sanitize(item.content || item.description)
  };
};

export default async function parseRss2json(data, url) {
  if (data.status !== 'ok') throw new Error(data.message || `Could not load ${url}`);
  const items = await Promise.all(data.items.map(item => article(item, data.feed, url)));
  return items.filter(Boolean);
}
