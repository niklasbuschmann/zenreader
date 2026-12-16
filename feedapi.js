import {createHash} from 'node:crypto';
import {Readable} from 'node:stream';
import {pipeline} from 'node:stream/promises';
import FeedParser from 'feedparser';
import xss from 'xss';

const sanitize = {stripIgnoreTag: true, stripIgnoreTagBody: ['script', 'style']};

async function collect(items) {
  const articles = [];
  for await (const {link: href, author, meta, title, date, description, summary} of items) {
    if (!/^https?:/i.test(href) || !URL.canParse(href)) continue;
    const link = new URL(href).href;
    articles.push({
      author: author || meta.author || meta.title,
      title: xss(title || '', {...sanitize, whiteList: {}}),
      link,
      date: date?.getTime() ?? null,
      id: createHash('sha256').update(link).digest('base64').slice(0, 6),
      content: xss(description || summary || '', sanitize)
    });
  }
  return articles;
}

export default async c => {
  const url = c.req.param('url');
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
    return c.json(articles, 200, {'Cache-Control': 'private, max-age=60'});
  } catch (error) {
    return c.json({message: error.message}, 500);
  }
};
