import parseRss2json from './rss2json.js';

const rss2json = localStorage.getItem('backend') !== 'node';
const user = JSON.parse(localStorage.getItem('user')) || {name: 'user', password: ''};

const toggleBackend = () => {
  localStorage.setItem('backend', rss2json ? 'node' : 'rss2json');
  location.reload();
};

const login = (name, password) => {
  localStorage.setItem('user', JSON.stringify({name, password, credentials: true}));
  location.assign('');
};

const query = async (url, body) => {
  const response = await fetch(url, {
    headers: {
      Authorization: `Basic ${btoa(user.name + ':' + user.password)}`,
      'Content-Type': 'application/json'
    },
    method: body === undefined ? 'GET' : 'PUT',
    body: JSON.stringify(body)
  });
  if (!response.ok) throw {
    message: `Could not connect to backend: ${response.status} ${response.statusText}`,
    status: response.status
  };
  return response;
};

const load = async () => {
  if (!rss2json) {
    const response = await query('api/');
    return response.json();
  }
  const state = {};
  for (const key of ['feeds', 'read', 'settings', 'articles']) {
    const value = localStorage.getItem('rss2json.' + key);
    if (value) state[key] = JSON.parse(value);
  }
  return state;
};

const save = async (param, value) => {
  if (rss2json) localStorage.setItem('rss2json.' + param, JSON.stringify(value));
  else await query(`api/${param}/`, value);
};

const articles = async url => {
  const endpoint = rss2json ? 'https://api.rss2json.com/v1/api.json?rss_url=' : 'feed/';
  const response = await fetch(endpoint + encodeURIComponent(url));
  if (!response.ok) throw new Error(`Connection failed: Could not load articles from ${url}`);
  const data = await response.json();
  const items = rss2json ? await parseRss2json(data, url) : data;
  return items.sort((a, b) => b.date - a.date);
};

const notify = (feed, articles) => {
  if (!articles.length || !document.hidden || window.Notification?.permission !== 'granted') return;
  new Notification(`${feed.title}: ${articles.length} new article${articles.length === 1 ? '' : 's'}`, {
    body: articles.map(article => article.title).join('\n'),
    icon: `https://${feed.url.split('/')[2]}/favicon.ico`
  });
};

const init = () => {
  const cached = !rss2json && localStorage.getItem('state');
  const state = cached ? JSON.parse(cached) : {
    feeds: [],
    read: {},
    articles: {},
    settings: {
      load: 100,
      frequency: 5,
      cache: true,
      notify: false,
      invert: false,
      layout: false,
      dark: false,
      showread: false
    }
  };

  return {...state, loading: true, error: false};
};

export default {rss2json, toggleBackend, user, login, load, save, articles, notify, init};
