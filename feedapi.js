const {createHash} = require('node:crypto');
const {Readable} = require('node:stream');
const Parser = require('rss-parser');
const xss = require('xss');

// Keep xml:base so relative links still produce the same read marks.
const attrs = ['$', 'attrs', {keepArray: true}];
const parser = new Parser({customFields: {
  feed: [attrs],
  item: [attrs, 'updated', ['link', 'links', {keepArray: true}]]
}});
const baseURL = (attrs, url) => attrs?.['xml:base'] ? new URL(attrs['xml:base'], url) : url;
const sanitize = {stripIgnoreTag: true, stripIgnoreTagBody: ['script', 'style']};

function article(item, feed, url) {
  const base = baseURL(item.attrs, url);
  const linkAttrs = item.links?.find(link => link.$?.href === item.link)?.$;
  const href = item.link || item.guid || item.id;
  const origin = item.link ? baseURL(linkAttrs, base) : undefined;
  if (!href || !URL.canParse(href, origin)) return;
  const link = new URL(href, origin).href;
  if (!/^https?:/.test(link)) return;

  return {
    author: item.creator || item.author || feed.creator || feed.author || feed.title,
    title: xss(item.title || '', {...sanitize, whiteList: {}}),
    link,
    date: Date.parse(item.updated || item.isoDate || item.pubDate),
    id: createHash('sha256').update(link).digest('base64').slice(0, 6),
    content: xss(item['content:encoded'] || item.content || item.summary || '', {
      ...sanitize,
      safeAttrValue(tag, name, value) {
        if (value && (name === 'src' || name === 'href') && URL.canParse(value, base))
          value = new URL(value, base).href;
        return xss.safeAttrValue(tag, name, value);
      }
    })
  };
}

module.exports = async ({params: {url}}, res) => {
  try {
    if (!/^https?:\/\//i.test(url)) throw new Error('Invalid feed URL');
    const response = await fetch(url, {signal: AbortSignal.timeout(30_000)});
    if (!response.ok || !response.body) {
      await response.body?.cancel();
      throw new Error(response.statusText || 'Empty feed');
    }

    // rss-parser needs a complete document. Limit the decompressed XML before parsing.
    const chunks = [];
    let size = 0;
    for await (const chunk of Readable.fromWeb(response.body)) {
      size += chunk.length;
      if (size > 16 * 1024 * 1024) throw new Error('Feed exceeds 16 MiB');
      chunks.push(chunk);
    }
    const feed = await parser.parseString(Buffer.concat(chunks).toString());
    const base = baseURL(feed.attrs, response.url);
    const articles = feed.items.map(item => article(item, feed, base)).filter(Boolean);
    res.set('Cache-Control', 'public, max-age=60').json(articles);
  } catch (error) {
    res.status(500).json({message: error.message});
  }
};
