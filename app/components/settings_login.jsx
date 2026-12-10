import api from '../api.jsx';

const message = error => {
  if (!error)
    return api.rss2json ? 'Subscriptions and read marks are saved in this browser.' : `Logged in as: ${api.user.name}`;
  if (error.status !== 401)
    return error.message || error;
  if (api.user.credentials)
    return 'Wrong username / password combination';
  return 'Please log in to continue';
};

const Login = props =>
  <>
    <h2>Login</h2>
    <div>Use rss2json<button aria-label="Use rss2json" aria-pressed={api.rss2json} onClick={() => location.assign(api.rss2json ? '?backend=node' : '?backend=rss2json')}><span className={api.rss2json ? 'fa fa-toggle-on' : 'fa fa-toggle-off'} /></button></div>
    <div style={`border-radius: 5px; padding: 1em 1.5em; background: ${(!props.error || props.error.status === 401) ? '#46f' : '#f24'}`}>{message(props.error)}</div>
    <Show when={!api.rss2json && props.error}>
      <div><input id="email" type="text" placeholder="Username" value={api.user.name || 'user'} style="width: inherit; text-align: inherit" /></div>
      <div><input id="password" type="password" placeholder="Password" value={api.user.password} style="width: inherit; text-align: inherit" /></div>
      <div><button title="Login" onClick={() => api.login(document.querySelector('#email').value, document.querySelector('#password').value)} style="width: inherit"><span className="icon fa fa-sign-in" /><span>Login</span></button></div>
    </Show>
  </>

export default Login;
