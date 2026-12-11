const Dialog = props => <dialog open onCancel={props.dismiss} onClick={({target}) => target.matches('dialog') && props.dismiss()}>
  {props.children}
</dialog>;

export default Dialog;
