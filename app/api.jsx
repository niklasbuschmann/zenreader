const accents = ['orange', 'rose', 'violet', 'blue', 'teal', 'green', 'slate'];
const defaults = {
  load: 100, notify: false, invert: false, dark: false, accent: 'orange', showread: true, size: 16, sans: false, compact: false
};

const readLocal = key => JSON.parse(localStorage.getItem(key) || 'null');
const writeLocal = (key, value) => localStorage.setItem(key, JSON.stringify(value));
const user = readLocal('user');
let backend = 'server';
let lastArticles = {};

const authHeader = () => ({
  Authorization: 'Basic ' + new TextEncoder().encode(`${user?.name ?? 'user'}:${user?.password ?? ''}`).toBase64(),
  'Content-Type': 'application/json'
});

async function send(url, opts) {
  const res = await fetch(url, opts);
  if (!res.ok) throw res;
  return res;
}

function login(name, password) {
  writeLocal('user', {name, password});
  location.reload();
}

async function load() {
  const res = await send('api/', {headers: authHeader()}).catch(err => {
    if (!(err instanceof TypeError) && ![404, 405].includes(err.status)) throw err;
  });
  const account = res && !res.headers.get('content-type')?.includes('text/html') ? await res.json() : null;
  backend = !account ? 'rss2json' : account.device ? 'device' : 'server';
  const {feeds = [], read = {}, settings} = backend === 'server' ? account : readLocal('zenreader') || {};
  return {feeds, read, settings: {...defaults, ...settings}};
}

const save = async patch => backend === 'server'
  ? send('api/', {method: 'PATCH', headers: authHeader(), body: JSON.stringify(patch)})
  : writeLocal('zenreader', {...readLocal('zenreader'), ...patch});

function text(html) {
  const box = document.createElement('template');
  box.innerHTML = (html || '').replace(/<\/(p|div|h[1-6]|li)>/gi, '$& ');
  return box.content.textContent.trim().replace(/\s+/g, ' ');
}

const prepare = ({title, content, image, ...item}) => ({
  ...item, content, title: text(title), excerpt: text(content),
  image: image || content?.match(/<img[^>]*\ssrc="(https?:[^"]+)"/i)?.[1]
});

async function fetchFeed(url) {
  const isFallback = backend === 'rss2json';
  const base = isFallback ? 'https://api.rss2json.com/v1/api.json?rss_url=' : 'feed/';
  const res = await send(base + encodeURIComponent(url), {
    headers: isFallback ? {} : authHeader(),
    signal: AbortSignal.timeout(30000)
  });
  const data = await res.json();
  if (Array.isArray(data)) return data;
  const {default: parse, feedXML} = await import('./rss2json.js');
  return parse(data.xml ? feedXML(data.xml) : data, url);
}

function notify(title, items, previous) {
  const fresh = items.filter(item => previous && !previous.has(String(item.id)));
  if (fresh.length && document.hidden && window.Notification?.permission === 'granted')
    new Notification(`${title} · ${fresh.length} new`, {body: fresh.map(item => item.title).join('\n')});
}

async function articles({url, title}, settings) {
  const items = await fetchFeed(url);
  const list = items.sort((a, b) => b.date - a.date).slice(0, settings.load).map(prepare);
  if (settings.notify) notify(title, list, lastArticles[url]);
  lastArticles[url] = new Set(list.map(item => String(item.id)));
  return list;
}

export default {accents, defaults, user, login, load, save, articles};
