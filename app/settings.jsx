import {useState} from 'preact/hooks';
import Modal from './modal.jsx';
import {Icon} from './icons.jsx';
import api from './api.jsx';
import {parse, stringify} from './opml.jsx';

const General = ({change, settings}) => {
  const [notice, setNotice] = useState('');
  const notifications = async ({currentTarget: input}) => {
    const enabled = input.checked;
    input.checked = false;
    const notify = enabled && await Notification.requestPermission().catch(() => 'denied') === 'granted';
    change({notify});
    setNotice(enabled && !notify ? 'Allow notifications in your browser’s site settings to enable them.' : '');
  };

  return <>
    <label class="setting">
      Articles per feed
      <input type="number" min="1" max="200" defaultValue={settings.load}
        onChange={({currentTarget: input}) => input.validity.valid && change({load: input.valueAsNumber})}
        onKeyDown={({key, currentTarget}) => key === 'Enter' && currentTarget.blur()}/>
    </label>
    <div class="setting palette" role="radiogroup" aria-labelledby="accent-label">
      <span id="accent-label">Accent color</span>
      <div>
        {api.accents.map(name =>
          <input type="radio" name="accent" value={name} title={name} class={name} aria-label={name} style="color: var(--accent)"
            checked={settings.accent === name} onChange={() => change({accent: name})}/>
        )}
      </div>
    </div>
    {window.Notification && <>
      <label class="setting">
        Notifications
        <input type="checkbox" role="switch" checked={settings.notify && Notification.permission === 'granted'} onChange={notifications}/>
      </label>
      {notice && <small role="status">{notice}</small>}
    </>}
    <label class="setting">
      Dark sidebar
      <input type="checkbox" role="switch" checked={settings.invert} onChange={({currentTarget}) => change({invert: currentTarget.checked})} />
    </label>
  </>;
};

const Feeds = ({feeds, replace}) => {
  const download = 'data:application/xml;charset=utf-8,' + encodeURIComponent(stringify('Zen Reader export', feeds));
  const [{status, message}, setResult] = useState({status: '', message: 'Drop OPML here to import'});

  const importFiles = event => {
    event.preventDefault();
    const files = Array.from(event.target.files || event.dataTransfer.files);
    Promise.all(files.map(file => file.text().then(parse))).then(lists => {
      if (lists.some(list => !list.length)) throw new Error('Could not parse file');
      replace(lists.flat());
      setResult({status: 'success', message: 'Successfully imported OPML'});
    }).catch(error => setResult({status: 'error', message: error.message}));
  };

  return <>
    <a class="setting" style="color: inherit" download="exported feeds.opml" href={download}>Export OPML<Icon name="download"/></a>
    <label class={`import ${status}`} onDrop={importFiles} onDragOver={event => {event.preventDefault(); setResult({status: 'drag', message: 'Almost done'});}}>
      <input type="file" multiple onChange={importFiles}/>
      <Icon name={status === 'success' ? 'check' : 'upload'}/>
      <span role="status">{message}</span>
    </label>
  </>;
};

const Login = ({error}) => <form class="login" onSubmit={event => {
  event.preventDefault();
  const {user, password} = event.currentTarget.elements;
  api.login(user.value, password.value);
}}>
  {api.user.credentials && <div class="notice"><span><b>Status: </b>{`${error.status} ${error.statusText}`}</span></div>}
  <input name="user" autocomplete="username" aria-label="Username" placeholder="Username" autofocus required defaultValue={api.user.name || ''} />
  <input name="password" type="password" aria-label="Password" placeholder="Password" autocomplete="current-password" />
  <button class="primary" type="submit">Sign in</button>
</form>;

export default ({error, dismiss, settings, change, feeds, replace}) =>
  <Modal title={error ? 'Sign in' : 'Settings'} dismiss={dismiss}>
    {error ? <Login error={error} /> : <>
      <General settings={settings} change={change}/>
      <Feeds feeds={feeds} replace={replace}/>
    </>}
  </Modal>;
