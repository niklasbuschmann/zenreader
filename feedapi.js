const {createHash} = require('node:crypto');
const needle = require('needle');
const feedparser = require('feedparser');
const JSONStream = require('JSONStream');
const es = require('event-stream');
const xss = require('xss');

const article = entry => ({
  author: entry.author || entry.meta.author || entry.meta.title,
  title: entry.title,
  link: entry.link,
  date: Date.parse(entry.date || entry.pubDate),
  id: createHash('sha256').update(entry.link).digest('base64').slice(0, 6),
  content: xss(entry.description || entry.summary, {stripIgnoreTag: true, stripIgnoreTagBody: ['script', 'style']})
});

module.exports = (req, res) => {
  const {url} = req.params;
  const source = needle.get(url, {parse: false, follow: 4});
  function handleError(error) {
    this.unpipe?.();
    if (res.writableEnded || res.destroyed) return;
    if (res.headersSent) res.destroy(error);
    else res.status(500).json({message: error.message});
  }

  source.on('response', ({statusCode, statusMessage}) => {
    if (statusCode >= 400) source.emit('error', new Error(statusMessage));
  });
  source.on('error', handleError)
    .pipe(feedparser({feedurl: url}).on('error', handleError))
    .pipe(es.mapSync(article).on('error', handleError))
    .pipe(JSONStream.stringify().on('error', handleError))
    .pipe(res.set({
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'public, max-age=60'
    }));
};
