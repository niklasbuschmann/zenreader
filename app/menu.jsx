import {Badge, Icon, Tool} from './icons.jsx';

const Row = ({selected, edit, select, children, name, count}) => <div class={`row ${selected && 'active'} ${edit && 'editable'}`}>
  <button onClick={select}>
    {children}<span class="truncate">{name}</span>
    <span class="count">{count || ''}</span>
  </button>
  {edit && <Tool label={`Edit ${name}`} icon="edit" onClick={edit}/>}
</div>;

export default ({articles, feeds, read, selected, settings: {dark, invert}, change, select, edit, configure}) => {
  const unread = url => (articles[url] || []).filter(({id}) => !read[id]).length;
  const rows = feeds.map(feed => ({feed, count: unread(feed.url)}));
  const tags = Array.from(new Set(feeds.flatMap(({tags}) => tags || [])));
  const total = tag => rows.reduce((sum, {feed, count}) => tag && !feed.tags?.includes(tag) ? sum : sum + count, 0);

  return <aside class={invert ? 'inverted' : ''} aria-label="Feeds">
    <div class="search-bar">
      <label class="search">
        <Icon name="search"/>
        <input id="search" aria-label="Search articles" placeholder="Search" value={selected.query || ''}
          onInput={({currentTarget}) => select({query: currentTarget.value})}/>
      </label>
      <Tool class="menu-button" label="Close menu" icon="close" onClick={() => document.body.classList.toggle('drawer')}/>
    </div>
    <nav>
      <Row name="All" count={total()} selected={!selected.url && !selected.category} select={() => select({})}><Icon name="all"/></Row>
      <h3>My feeds<Tool icon="plus" label="Add feed" onClick={() => edit(true)}/></h3>
      {rows.map(({feed, count}) =>
        <Row key={feed.url} name={feed.title} count={count} selected={selected.url == feed.url}
          edit={() => edit(feed)} select={() => select(feed)}><Badge feed={feed}/>
        </Row>
      )}
      <h3>Tags</h3>
      {tags.map(tag => <Row key={tag} name={tag} count={total(tag)} selected={selected.category == tag}
        select={() => select({category: tag})}><Icon name="tag"/></Row>)}
    </nav>
    <footer>
      <Tool label={dark ? 'Light theme' : 'Dark theme'} icon={dark ? 'sun' : 'moon'} onClick={() => change({dark: !dark})}/>
      <Tool icon="settings" label="Settings" onClick={() => configure(true)}/>
    </footer>
  </aside>;
};
