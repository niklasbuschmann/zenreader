import Login from './settings_login.jsx';
import General from './settings_general.jsx';
import Feeds from './settings_feeds.jsx';
import About from './settings_about.jsx';
import api from '../api.jsx';

const nuke = () => {
  window.onpagehide = null;
  window.localStorage.removeItem('state');
  window.localStorage.setItem('user', JSON.stringify({name: '', password: ''}));
  window.location.assign('');
};

const Settings = props =>
  <dialog open onClick={() => props.configure(false)}>
    <div className="dark settings overflow" onClick={event => event.stopPropagation()} style="width: 47em; height: 27em" >
      <aside>
        <nav className="grow">
          <button classList={{'blue selected': props.configuring === 'Login' }} onClick={() => props.configure('Login')}><span className="icon fa fa-user-circle" />Login</button>
          <button classList={{'blue selected': props.configuring === 'General' }} onClick={() => props.configure('General')}><span className="icon fa fa-wrench" />General</button>
          <button classList={{'blue selected': props.configuring === 'Feeds' }} onClick={() => props.configure('Feeds')}><span className="icon fa fa-rss" />Feeds</button>
          <button classList={{'blue selected': props.configuring === 'About' }} onClick={() => props.configure('About')}><span className="icon fa fa-terminal" />About</button>
        </nav>
        <Show when={!api.rss2json}><button className="red" style="color: inherit" onClick={nuke}><span className="fa fa-power-off icon" />Logout</button></Show>
      </aside>
      <main className="spread" style="position: relative">
        <Show when={props.configuring === 'Login'}><Login error={props.error} /></Show>
        <Show when={props.configuring === 'General'}><General set={props.set} settings={props.settings} /></Show>
        <Show when={props.configuring === 'Feeds'}><Feeds set={props.set} settings={props.settings} feeds={props.feeds} add={props.replace} /></Show>
        <Show when={props.configuring === 'About'}><About /></Show>
      </main>
    </div>
  </dialog>

export default Settings;
