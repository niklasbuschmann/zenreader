import Modal from './modal.jsx';
import {Icon} from './icons.jsx';
import {parseTags} from './opml.jsx';

export default ({old, replace, close}) => {
  const save = feeds => {
    replace(feeds, old);
    close();
  };
  const submit = event => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const url = data.get('url').trim();
    const title = data.get('title').trim() || new URL(url).hostname;
    save([{title, url, tags: parseTags(data.get('tags'))}]);
  };
  return <Modal title={old?.title ? 'Edit' : 'Subscribe'} dismiss={close}>
    <form onSubmit={submit}>
      <label>Title<input name="title" placeholder="Title" defaultValue={old?.title || ''}/></label>
      <label>Feed URL<input type="url" name="url" placeholder="https://example.com/feed.xml" required pattern="https?://.+" defaultValue={old?.url || ''}/></label>
      <label>Tags<input name="tags" placeholder="example, tag" defaultValue={old?.tags?.join(', ') || ''}/></label>
      <footer>
        {old?.title &&
          <button type="button" class="danger" onClick={() => confirm('Remove this subscription?') && save([])}>
            <Icon name="trash"/>Remove
          </button>
        }
        <button type="button" onClick={close}><Icon name="close"/> Cancel</button>
        <button class="primary"><Icon name="check"/>{old?.title ? 'Save' : 'Subscribe'}</button>
      </footer>
    </form>
  </Modal>;
};
