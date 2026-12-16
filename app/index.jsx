import './index.sass';
import {render} from 'preact';
import api from './api.jsx';
import App from './app.jsx';

const state = {selected: {}, feeds: [], articles: {}, read: {}, failed: {}, settings: api.defaults};
const set = (obj, save) => {
  Object.assign(state, obj);
  if (obj.feeds)
    obj.feeds.forEach(actions.fetch);
  if (save)
    api.save(obj).catch(error => set({error}));
  render(<App {...state} {...actions} />, document.body);
};

const actions = {
  select: selected => set({selected}),
  edit: editing => set({editing}),
  configure: config => set({config}),
  fetch: feed => api.articles(feed, state.settings)
    .then(articles => set({articles: {...state.articles, [feed.url]: articles}, failed: {...state.failed, [feed.url]: false}}))
    .catch(() => set({failed: {...state.failed, [feed.url]: true}})),
  change: patch => set({settings: {...state.settings, ...patch}}, true),
  replace: (added, removed) => {
    const feeds = added.concat(state.feeds.filter(feed => feed !== removed)).filter((feed, i, arr) => arr.findIndex(x => x.url == feed.url) == i);
    set({feeds}, true);
  },
  mark: (ids, isread) => {
    [].concat(ids).forEach(id => state.read[id] = isread ? 1 : undefined);
    set({read: state.read}, true);
  }
};

api.load().then(result => set(result)).catch(error => set({error}));
setInterval(() => state.feeds.forEach(actions.fetch), 60000 * state.settings.frequency);
