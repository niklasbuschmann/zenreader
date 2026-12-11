import {createSignal} from 'solid-js';
import Dialog from './dialog.jsx';

const feedUrl = value => /^https?:\/\//i.test(value) && URL.canParse(value) ? new URL(value) : null;

const Edit = props => <Dialog dismiss={props.cancel}>
  <main style="width: min(35em, 100% - 1.5rem)">
    <section>
      <p><b>Title</b><input type="text" style="width: 100%" value={props.old.title || ''} placeholder="Blog" autofocus /></p>
      <p><b>Link</b><input style="width: 100%" type="text" value={props.old.url || ''} placeholder="https://example.com/feed.xml" /></p>
      <p><b>Tags</b><input type="text" style="width: 100%" value={props.old.tags?.join(', ') || ''} placeholder="example, tag" /></p>
    </section>
    <footer>
      <Show when={props.old.title}><button onClick={() => props.replace([], props.old)}>Remove</button></Show>
      <Show when={!props.old.title}><button onClick={props.cancel}>Cancel</button></Show>
      <button>{props.old.title ? 'Save changes' : 'Subscribe'}</button>
    </footer>
  </main>
</Dialog>;

export default Edit;
