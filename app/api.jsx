const accents = ['orange', 'rose', 'violet', 'blue', 'teal', 'green', 'slate'];
const defaults = {
  load: 100, frequency: 5, notify: false, invert: false, dark: false, accent: 'orange', showread: true, size: 16, sans: false, compact: false
};

const readLocal = key => JSON.parse(localStorage.getItem(key) || 'null');
const writeLocal = (key, value) => localStorage.setItem(key, JSON.stringify(value));
const user = readLocal('user') || {name: 'user', password: ''};
let backend = 'server';
let lastArticles = {};

async function query(url, body, {name, password} = user) {
  const token = new TextEncoder().encode(name + ':' + password).toBase64();
  const response = await fetch(url, {
    method: body === undefined ? 'GET' : 'PUT',
    headers: {Authorization: 'Basic ' + token, 'Content-Type': 'application/json'},
    body: JSON.stringify(body)
  });
  if (!response.ok) throw response;
  return response;
}

async function readAccount(auth) {
  const response = await query('api/', undefined, auth).catch(error => {
    if (!(error instanceof TypeError) && ![404, 405].includes(error.status)) throw error;
  });
  if (!response || response.headers.get('content-type')?.includes('text/html')) return null;
  return response.json();
}

async function login(name, password) {
  const next = {name, password, credentials: true};
  const account = await readAccount(next).catch(error => error);
  writeLocal('user', next);
  location.reload();
}

async function load() {
  const account = await readAccount();
  backend = !account ? 'rss2json' : account.device ? 'device' : 'server';
  const get = key => backend === 'server' ? account[key] : readLocal('rss2json.' + key);
  const articles = get('articles') || {};
  lastArticles = {...articles};
  return {
    feeds: get('feeds') || [], read: get('read') || {}, articles,
    settings: {...defaults, ...get('settings')}
  };
}

async function save(obj) {
  return Promise.all(Object.entries(obj).map(([key, value]) => {
    if (backend === 'server') return query('api/' + key + '/', value);
    return writeLocal('rss2json.' + key, value);
  }));
}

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
  const base = backend === 'rss2json' ? 'https://api.rss2json.com/v1/api.json?rss_url=' : 'feed/';
  const target = base + encodeURIComponent(url);
  const response = backend === 'server'
    ? await query(target)
    : await fetch(target, {signal: AbortSignal.timeout(30000)});
  if (!response.ok) throw new Error('Could not load feed');

  const data = await response.json();
  if (Array.isArray(data)) return data;
  const {default: parse, feedXML} = await import('./rss2json.js');
  return parse(data.xml ? feedXML(data.xml) : data, url);
}

function notify(title, items, previous) {
  const fresh = items.filter(item => previous && !previous.has(String(item.id)));
  if (fresh.length && document.hidden && window.Notification?.permission == 'granted')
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
