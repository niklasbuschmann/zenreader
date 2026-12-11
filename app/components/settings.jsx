import Dialog from './dialog.jsx';
import {createSignal} from 'solid-js';
import api from '../api.jsx';
import { createStore } from 'solid-js/store';
import {parse, stringify} from '../opml.jsx';

const General = props => {
  const articles = ({currentTarget: input}) => {
    if (input.validity.valid) props.set({load: input.valueAsNumber});
  };

  const [notice, setNotice] = createSignal('');
  const notifications = async ({currentTarget: input}) => {
    if (!input.checked) {props.set({notify: false}); return;}
    input.checked = false;
    const permission = await window.Notification.requestPermission().catch(() => 'denied');
    input.checked = permission === 'granted';
    props.set({notify: input.checked});
    setNotice(permission === 'granted' ? '' : 'Allow notifications in your browser’s site settings to enable them.');
  };

  return <>
    <p>
      <b>Articles per feed</b>
      <input type="number" min="1" max="200" style="padding: .1em .5em" value={props.settings.load} onChange={articles} onKeyDown={event => {if (event.key === 'Enter') event.currentTarget.blur()}} />
    </p>
    <Show when={window.Notification}>
      <p>
        <b>Notifications</b>
        <input type="checkbox" switch checked={!!props.settings.notify && window.Notification?.permission === 'granted'} onChange={notifications} />
        <Show when={notice()}><small>{notice()}</small></Show>
      </p>
    </Show>
    <p>
      <b>Dark sidebar</b>
      <input type="checkbox" switch checked={props.settings.invert} onChange={({currentTarget}) => props.set({invert: currentTarget.checked})} />
    </p>
  </>;
};

const download = feeds => URL.createObjectURL(new Blob([stringify('Zen Reader export', feeds)], {type: 'application/xml'}));

const Feeds = props => {
  const [state, setState] = createStore({drag: false, success: false, error: ''});

  const importFiles = async files => {
    setState({drag: false, success: false, error: ''});
    if (!files.length) return;
    try {
      const lists = await Promise.all(Array.from(files, async file => {
        const feeds = parse(await file.text());
        if (!feeds.length) throw new Error('Could not parse file');
        return feeds;
      }));
      props.add(lists.flat());
      setState({success: true});
    } catch (error) {
      setState({error: error.message});
    }
  };

  return <label style={`color: ${state.error ? '#f24' : state.drag || state.success ? '#0c0' : '#46f'}; justify-content: center; cursor: pointer; background: #57f1; border: 2px dashed; border-radius: 5px; margin: 1em 0 2em; padding: 1.5em;`}
    onDrop={event => {event.preventDefault(); importFiles(event.dataTransfer.files)}}
    onDragOver={event => {event.preventDefault(); setState({drag: true})}}
    onDragLeave={() => setState({drag: false})}>
    <input style="display: none" type="file" multiple aria-label="Import OPML" onChange={({currentTarget: input}) => {
      importFiles(input.files);
      input.value = '';
    }} />
    <span>{state.error || (state.success ? 'Successfully imported OPML' : 'Drop OPML here to import')}</span>
  </label>;
};

const Login = props => <Show when={props.error && !props.loading}>
  <p>{props.error.status === 401 ? (api.user.credentials ? 'Check your username and password.' : '') : props.error.message || String(props.error)}</p>
  <h3>Login</h3>
  <form style="margin: 2em 0" onSubmit={event => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    api.login(data.get('username'), data.get('password'));
  }}>
    <input name="username" autocomplete="username" placeholder="username" autofocus required value={api.user.name || ''} />
    <input name="password" type="password" placeholder="password" autocomplete="current-password" />
    <button style="line-height: 2em" type="submit">Sign in</button>
  </form>
</Show>;

const Settings = props =>
  <Dialog dismiss={() => props.configure(false)}>
    <main style="width: min(40em, 100% - 1.5rem)">
      <section class="spread">
        <h2 style="justify-content: center">Settings</h2>
        <Login error={props.error} loading={props.loading} />
        <Show when={!props.error || props.loading}>
          <General set={props.set} settings={props.settings} />
          <p>
            <b>Export OPML</b>
            <a download="exported feeds.opml" href={download(props.feeds)} class="fa fa-download" aria-label="Export OPML" />
          </p>
          <Feeds add={props.replace} />
        </Show>
      </section>
    </main>
  </Dialog>;

export default Settings;
