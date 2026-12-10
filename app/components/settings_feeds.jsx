import { createStore } from 'solid-js/store';
import {parse, stringify} from '../opml.jsx';
import {Input, Output, readText} from './file.jsx';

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

  return <>
    <h2>Import / Export</h2>
    <div>Import OPML<Input onFiles={importFiles}><button className="blue" title="import OPML"><span className="fa fa-upload" /></button></Input></div>
    <div>Export OPML<Output getContent={() => stringify('Zen Reader export', props.feeds)} name="exported feeds.opml" type="application/xml"><button className="blue" title="export OPML"><span className="fa fa-download" /></button></Output></div>
    <div>Delete Feeds <button onClick={() => props.add([], false, true)} className="red" title="Delete feeds"><span className="fa fa-trash" /></button></div>
    <div onDrop={event => {event.preventDefault(); importFiles(event.dataTransfer.files)}}
      onDragOver={event => {event.preventDefault(); setState({drag: true})}}
      onDragLeave={() => setState({drag: false})}>
      <p style={`color: ${state.error ? '#f24' : (state.drag || state.success) ? '#0c0' : '#46f'}; border: 2px dashed; margin: 1.5em 0; padding: 1.5em; text-align: center; border-radius: 5px; width: 100%`}>
        {state.error || (state.success ? 'Successfully imported OPML' : 'Drop opml here to import')}
      </p>
    </div>
  </>;
};

export default Feeds;
