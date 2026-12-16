const show = el => queueMicrotask(() => el?.showModal());

export default ({title, dismiss, children}) => <dialog ref={show} onClick={event => event.target == event.currentTarget && dismiss()}>
    <h1>{title}</h1>
    {children}
  </dialog>;
