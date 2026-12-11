import parseRss2json from './rss2json.js';

let rss2json = false;

const user = JSON.parse(localStorage.getItem('user')) || {name: 'user', password: ''};

const login = (name, password) => {
  localStorage.setItem('user', JSON.stringify({name, password, credentials: true}));
  location.assign('');
};

const query = async (url, body) => {
  const credentials = new TextEncoder().encode(user.name + ':' + user.password);
  const response = await fetch(url, {
    headers: {
      Authorization: 'Basic ' + btoa(String.fromCharCode(...credentials)),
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
  if (rss2json) {
    const state = {};
    for (const key of ['feeds', 'read', 'settings', 'articles']) {
      const value = localStorage.getItem('rss2json.' + key);
      if (value) state[key] = JSON.parse(value);
    }
    return state;
  }
  return query('api/').then(response => response.json()).catch(error => {
    if (error.status === 401) return {error, configuring: 'Login'};
    console.log('Could not connect to backend. Falling back to rss2json.');
    console.error(error);
    rss2json = true;
    return load();
  });
};

const save = async (param, value) => {
  if (rss2json) 
    return localStorage.setItem('rss2json.' + param, JSON.stringify(value));
  return query(`api/${param}/`, value);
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

const init = () => ({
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
  },
  loading: true,
  error: false
});

export default {get rss2json() { return rss2json; }, user, login, load, save, articles, notify, init};
