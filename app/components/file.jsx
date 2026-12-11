const objectUrl = (content, type = 'text/plain') => URL.createObjectURL(new Blob([content], {type}));

// readAsText also recognizes UTF-16 files by their byte order mark.
const readText = file => new Promise((resolve, reject) => {
  const reader = new FileReader();
  reader.onload = () => resolve(reader.result);
  reader.onerror = () => reject(reader.error);
  reader.readAsText(file);
});

const Output = props => <span onClick={event => event.currentTarget.firstChild.click()}>
    <a download={props.name} href={objectUrl(props.getContent(), props.type)} style="display: none" />
    {props.children}
  </span>

const Input = props => <div {...props} style="cursor: pointer" onClick={event => event.currentTarget.firstChild.click()}>
    <input type="file" multiple={props.multiple} accept={props.accept} style="display: none" onChange={event => props.onFiles(event.currentTarget.files)} />
    {props.children}
  </div>

export {Output, Input, readText};
