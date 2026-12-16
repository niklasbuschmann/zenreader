import Settings from './settings.jsx';
import Menu from './menu.jsx';
import Edit from './edit.jsx';
import Articles from './articles.jsx';

export default ({editing, config, error, ...props}) => <div style={`color-scheme: ${props.settings.dark ? 'dark' : 'light'}`} class={props.settings.accent}>
  <Menu {...props}/>
  <Articles {...props}/>
  {editing && <Edit old={editing} replace={props.replace} close={() => props.edit(false)}/>}
  {(config || error) && <Settings {...props} error={error} dismiss={() => props.configure(false)}/>}
</div>;
