import Dialog from './dialog.jsx';
import {createSignal} from 'solid-js';
import api from '../api.jsx';
import { createStore } from 'solid-js/store';
import {parse, stringify} from '../opml.jsx';

const General = props => {
  const [invalid, setInvalid] = createSignal(false);
  const articles = ({currentTarget: input}) => {
    setInvalid(!input.validity.valid);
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
    <p>
      <b>Notifications</b>
      <input type="checkbox" switch checked={!!props.settings.notify && window.Notification?.permission === 'granted'}
        disabled={!window.Notification} onChange={notifications} />
    </p>
    <Show when={!window.Notification || notice()}>
      <small role="status">{notice() || 'Notifications are unavailable in this browser.'}</small>
    </Show>
    <p>
      <b>Dark menu</b>
      <input type="checkbox" switch checked={props.settings.invert} onChange={({currentTarget}) => props.set({invert: currentTarget.checked})} />
    </p>
  </>;
};

const objectUrl = (content, type = 'text/plain') => URL.createObjectURL(new Blob([content], {type}));

const readText = file => new Promise((resolve, reject) => {
  const reader = new FileReader();
  reader.onload = () => resolve(reader.result);
  reader.onerror = () => reject(reader.error);
  reader.readAsText(file);
});

const Output = props => <span onClick={event => event.currentTarget.firstChild.click()}>
    <a download={props.name} href={objectUrl(props.getContent(), props.type)} style="display: none" />
    {props.children}
  </span>;

const Input = props => <div {...props} style="cursor: pointer; margin-bottom: 1em" onClick={event => event.currentTarget.firstChild.click()}>
    <input type="file" multiple={props.multiple} accept={props.accept} style="display: none" onChange={event => props.onFiles(event.currentTarget.files)} />
    {props.children}
  </div>;

const Feeds = props => {
  const [state, setState] = createStore({drag: false, success: false, error: ''});

  const importFiles = async files => {
    setState({drag: false, success: false, error: ''});
    if (!files.length) return;
    try {
      await Promise.all(Array.from(files, async file => {
        const feeds = parse(await readText(file));
        if (!feeds.length) throw new Error('Could not parse file');
        props.add(feeds);
      }));
      setState({success: true});
    } catch (error) {
      setState({error: error.message});
    }
  };

  return <Input onFiles={importFiles} onDrop={event => {event.preventDefault(); importFiles(event.dataTransfer.files)}}
      onDragOver={event => {event.preventDefault(); setState({drag: true})}}
      onDragLeave={() => setState({drag: false})}>
      <div style={`color: ${state.error ? '#f24' : (state.drag || state.success) ? '#0c0' : '#46f'}; border: 2px dashed; margin: 1em 0; padding: 1.5em; text-align: center; border-radius: 5px; width: 100%; background: #57f1`}>
        {state.error || (state.success ? 'Successfully imported OPML' : 'Drop opml here to import')}
      </div>
  </Input>;
};

const logout = () => {
  localStorage.removeItem('state');
  localStorage.setItem('user', JSON.stringify({name: '', password: ''}));
  location.assign('');
};

const Login = props => {
  const login = event => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    api.login(data.get('username'), data.get('password'));
  };

  return <Show when={!props.loading && !api.rss2json}>
    <h3>Server account</h3>
    <Show when={props.error} fallback={<>
      <p>Signed in as <b>{api.user.name}</b></p>
      <button class="settings-action" type="button" onClick={logout}>Logout</button>
    </>}>
      <p role="alert">{props.error.status === 401
        ? (api.user.credentials ? 'Check your username and password.' : 'Sign in to your ZenReader server.')
        : props.error.message || String(props.error)}</p>
      <form class="settings-login" onSubmit={login}>
        <label>Username<input name="username" autocomplete="username" autofocus required value={api.user.name || ''} /></label>
        <label>Password<input name="password" type="password" autocomplete="current-password" /></label>
        <button class="settings-action" type="submit">Sign in</button>
      </form>
    </Show>
  </Show>;
};


const Settings = props =>
  <Dialog dismiss={() => props.configure(false)}
    focusHeading={!props.error && props.configuring !== 'import'}>
    <main style="width: min(40em, 100% - 1.5rem)">
      <section class="spread">
        <General set={props.set} settings={props.settings} />
        <Login error={props.error} loading={props.loading} />
        <p><b>Export OPML</b><Output getContent={() => stringify('Zen Reader export', props.feeds)} name="exported feeds.opml" type="application/xml"><button><span class="fa fa-download"></span></button></Output></p>
        <Feeds feeds={props.feeds} add={props.replace} />
      </section>
    </main>
  </Dialog>;

export default Settings;
