import { createStore } from 'solid-js/store';
import {parse, stringify} from '../opml.jsx';
import {Input, Output, readText} from './file.jsx';

const General = props => {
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
  return <>
    <h2>Settings</h2>
    <div>Articles per feed<input type="text" min="1" max="200" value={props.settings.load} onChange={event => props.set({load: event.target.value})} /></div>
    <div>{props.settings.notify ? 'Disable notifications' : 'Enable notifications'}<button onClick={() => {!props.settings.notify && Notification.requestPermission(); props.set({notify: !props.settings.notify})}}><span className={props.settings.notify ? 'fa fa-bell-slash' : 'fa fa-bell'} /></button></div>
    <div>Dark menu<button onClick={() => props.set({invert: !props.settings.invert})}><span className={props.settings.invert ? 'fa fa-toggle-on' : 'fa fa-toggle-off'} /></button></div>
    <div>Export OPML<Output getContent={() => stringify('Zen Reader export', props.feeds)} name="exported feeds.opml" type="application/xml"><button className="blue" title="export OPML"><span className="fa fa-download" /></button></Output></div>
    <Input onFiles={importFiles} onDrop={event => {event.preventDefault(); importFiles(event.dataTransfer.files)}}
      onDragOver={event => {event.preventDefault(); setState({drag: true})}}
      onDragLeave={() => setState({drag: false})}>
      <p style={`color: ${state.error ? '#f24' : (state.drag || state.success) ? '#0c0' : '#46f'}; border: 2px dashed; margin: 1.5em 0; padding: 1.5em; text-align: center; border-radius: 5px; width: 100%`}>
        {state.error || (state.success ? 'Successfully imported OPML' : 'Drop opml here to import')}
      </p>
    </Input>
  </>;
};
  
export default General;
