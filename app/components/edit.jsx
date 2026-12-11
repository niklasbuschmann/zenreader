const values = () => [{
  title: document.querySelector('#title').value,
  url: document.querySelector('#url').value,
  tags: document.querySelector('#tags').value.split(', ').filter(Boolean)
}];

const Edit = props =>
  <dialog open onClick={() => props.replace([])}>
    <main className="dark spread"  onClick={event => event.stopPropagation()} style="width: 35em">
      <h2>{props.old.title ? 'Edit' : 'Subscribe'}</h2>
      <div><input className="grow" id="title" placeholder="Title" type="text" value={props.old.title || ''} /></div>
      <div><input className="grow" id="url" placeholder="Link" type="url" value={props.old.url || ''} /></div>
      <div><input className="grow" id="tags" placeholder="Tags" type="text" value={props.old.tags?.join(', ') ?? ''} /></div>
      <div>
        {props.old.title ? <button className="red" onClick={() => props.replace([], props.old)}><span className="icon fa fa-trash" />Delete</button> : <span />}
        <button style="margin: 1.5em 0" className="blue" onClick={() => props.replace(values(), props.old)}><span className="icon fa fa-floppy-o" />Save</button>
      </div>
    </main>
  </dialog>

export default Edit;
