import './index.sass'
import { createEffect } from 'solid-js';
import { createStore } from 'solid-js/store';
import { render } from 'solid-js/web';
import api from './api.jsx';
import App from './components/app.jsx';

const [state, setState] = createStore(api.init());

async function fetchFeed(feed) {
  try {
    const items = await api.articles(feed.url);
    const articles = items.slice(0, state.settings.load);
    const previous = state.articles[feed.url];
    if (previous && state.settings.notify) {
      const seen = new Set(previous.map(article => article.id));
      api.notify(feed, articles.filter(article => !seen.has(article.id)));
    }
    setState('articles', feed.url, articles);
    return articles;
  } catch {
    return [];
  }
}

const actions = {
  select: selected => setState({selected}),
  edit: editing => setState({editing}),
  search: searching => setState({searching}),
  configure: configuring => setState({configuring}),
  throwerror: error => setState({error}),
  set: changed => {
    setState('settings', changed);
    api.save('settings', state.settings).catch(actions.throwerror);
  },
  replace: (updated, old, discard) => {
    const feeds = discard ? updated : [...updated, ...state.feeds.filter(feed => feed !== old)]
      .filter((feed, index, all) => all.findIndex(other => other.url === feed.url) === index);
    setState({feeds, editing: false, selected: false});
    api.save('feeds', state.feeds).catch(actions.throwerror);
    actions.fetch();
  },
  mark: (id, isread) => {
    setState('read', id, isread);
    api.save('read', state.read).catch(actions.throwerror);
  },
  markall: () => {
    const selected = state.selected || state.feeds.map(feed => feed.url);
    for (const article of selected.flatMap(url => state.articles[url] ?? []))
      setState('read', article.id, 1);
    api.save('read', state.read).catch(actions.throwerror);
  },
  fetch: () => Promise.all(state.feeds.map(fetchFeed))
};

async function start() {
  setState(await api.load());
  const articles = await actions.fetch();
  if (!api.rss2json)
    setState('read', Object.fromEntries(articles.flat().filter(({id}) => state.read[id]).map(({id}) => [id, 1])));
  setState({loading: false});
  setInterval(actions.fetch, 60_000 * state.settings.frequency);
}

start().catch(error => setState({error, configuring: 'Login'}));
window.onpagehide = () => {
  if (api.rss2json) api.save('articles', state.settings.cache ? state.articles : {}).catch(actions.throwerror);
  else localStorage.setItem('state', state.settings.cache ? JSON.stringify(state) : '');
};

createEffect(() => document.body.style.colorScheme = state.settings.dark ? 'dark' : 'light');

render(() => <App {...state} {...actions} selected={state.selected || state.feeds.map(feed => feed.url)} />, document.body);
