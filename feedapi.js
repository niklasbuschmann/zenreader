const {createHash} = require('node:crypto');
const {Readable} = require('node:stream');
const {pipeline} = require('node:stream/promises');
const FeedParser = require('feedparser');
const xss = require('xss');

const sanitize = {stripIgnoreTag: true, stripIgnoreTagBody: ['script', 'style']};

async function collect(items) {
  const articles = [];
  for await (const item of items) {
    if (!/^https?:/i.test(item.link) || !URL.canParse(item.link)) continue;
    const link = new URL(item.link).href;
    articles.push({
      author: item.author || item.meta.author || item.meta.title,
      title: xss(item.title || '', {...sanitize, whiteList: {}}),
      link,
      date: item.date?.getTime() ?? null,
      id: createHash('sha256').update(link).digest('base64').slice(0, 6),
      content: xss(item.description || item.summary || '', sanitize)
    });
  }
  return articles;
}

module.exports = async ({params: {url}}, res) => {
  try {
    if (!/^https?:\/\//i.test(url)) throw new Error('Invalid feed URL');
    const response = await fetch(url, {signal: AbortSignal.timeout(30_000)});
    if (!response.ok || !response.body) {
      await response.body?.cancel();
      throw new Error(response.statusText || 'Empty feed');
    }

    const source = Readable.fromWeb(response.body);
    let size = 0;
    source.on('data', chunk => {
      size += chunk.length;
      if (size > 16 * 1024 * 1024) source.destroy(new Error('Feed exceeds 16 MiB'));
    });

    const articles = await pipeline(source, new FeedParser({feedurl: response.url}), collect);
    res.set('Cache-Control', 'public, max-age=60').json(articles);
  } catch (error) {
    res.status(500).json({message: error.message});
  }
};
