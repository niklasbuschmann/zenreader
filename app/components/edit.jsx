import {createSignal} from 'solid-js';
import Dialog from './dialog.jsx';

const values = () => [{
  title: document.querySelector('#title').value,
  url: document.querySelector('#url').value,
  tags: document.querySelector('#tags').value.split(', ').filter(Boolean)
}];

const Edit = props => <Dialog dismiss={props.cancel}>
  <main style="width: min(35em, 100% - 1.5rem)">
    <section>
      <p><b>Title</b><input id="title" type="text" style="width: 100%" value={props.old.title || ''} placeholder="Blog" autofocus /></p>
      <p><b>Link</b><input id="url" style="width: 100%" type="text" value={props.old.url || ''} placeholder="https://example.com/feed.xml" /></p>
      <p><b>Tags</b><input id="tags" type="text" style="width: 100%" value={props.old.tags?.join(', ') || ''} placeholder="example, tag" /></p>
    </section>
    <footer>
      <Show when={props.old.title}><button onClick={() => props.replace([], props.old)}>Remove</button></Show>
      <Show when={!props.old.title}><button onClick={props.cancel}>Cancel</button></Show>
      <button onClick={() => props.replace(values(), props.old)}>{props.old.title ? 'Save changes' : 'Subscribe'}</button>
    </footer>
  </main>
</Dialog>;

export default Edit;
