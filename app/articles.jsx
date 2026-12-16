import {useMemo, useState} from 'preact/hooks';
import {memo} from 'preact/compat';
import {Icon, Tool, Badge} from './icons.jsx';
import Time from './time.jsx';

let block = false;

const Article = ({item, settings: {size, sans}, isread, mark, change, back, step}) => {
  const [focus, setFocus] = useState(false);
  return <main>
    <header class="bar">
      <Tool class="return" label="Back to articles" icon="back" onClick={back}/>
      <Tool label="Previous article" icon="up" onClick={() => step(-1)}/>
      <Tool label="Next article" icon="down" onClick={() => step(1)}/>
      <span class="space"/>
      <Tool disabled={!item.id} label={isread ? 'Mark unread' : 'Mark read'} icon={isread ? 'unread' : 'read'} onClick={() => {mark(item.id, !isread); block = true}}/>
      <Tool label="Reading preferences" popovertarget="reading-preferences"><span class="type">Aa</span></Tool>
      <div id="reading-preferences" popover="auto">
        <div class="adjust">
          <Tool icon="minus" label="Decrease font size" onClick={() => change({size: size - 1})}/>
          {size} px
          <Tool icon="plus" label="Increase font size" onClick={() => change({size: size + 1})}/>
        </div>
        <hr/>
        <button onClick={() => change({sans: false})}>Serif{!sans && <Icon name="check"/>}</button>
        <button onClick={() => change({sans: true})}>Sans serif{sans && <Icon name="check"/>}</button>
      </div>
      <Tool class="maximize" label={focus ? 'Exit focus mode' : 'Focus mode'} icon={focus ? 'shrink' : 'expand'}
        onClick={() => setFocus(document.body.classList.toggle('focus'))}/>
    </header>
    {item.id && <article key={item.key} tabindex="0" class={`reader ${sans ? 'sans' : 'serif'}`} style={{fontSize: size / 16 + 'rem'}}>
      <h1><a href={item.link}>{item.title}</a></h1>
      <div class="meta"><span>{item.author || ''}</span> · <Time date={item.date}/></div>
      <div class="prose" dangerouslySetInnerHTML={{__html: item.content}}/>
    </article>}
  </main>;
};

const Header = ({settings: {showread, compact}, items, change, mark}) => <header class="bar">
  <Tool class="menu-button" label="Show feeds" icon="menu" onClick={() => document.body.classList.toggle('drawer')}/>
  <h1 class="truncate">Articles</h1>
  <Tool label="Show read articles" active={showread} title={showread && 'Hide read articles'}
    icon={showread ? 'toggle-on' : 'toggle-off'} onClick={() => change({showread: !showread})}/>
  <Tool label="Mark all as read" icon="checks" onClick={() => mark(items.map(({id}) => id), true)}/>
  <Tool label="Compact view" active={compact} title={compact && 'Comfortable view'}
    icon={compact ? 'compact' : 'comfortable'} onClick={() => change({compact: !compact})}/>
</header>;

const Preview = memo(({item}) => <>
  <div class="origin">
    <Badge feed={item.feed}/><span class="truncate">{item.feed.title}</span><Time date={item.date}/>
  </div>
  <div class="summary">
    <div>
      <strong>{item.title}</strong>
      <span>{item.excerpt.slice(0, 180)}</span>
    </div>
    {item.image && <img src={item.image} loading="lazy" onError={event => event.target.hidden = true}/>}
  </div>
</>);
  
export default ({feeds, articles, selected, read, failed, edit, ...props}) => {
  const [current, open] = useState({});
  const {compact, showread} = props.settings;
  const errors = feeds.filter(({url}) => failed[url]);
  const empty = () => {
    if (!feeds.length)
      return <button class="primary" onClick={() => edit(true)}>Subscribe to a feed</button>;
    if (feeds.some(({url}) => !articles[url]))
      return 'Loading articles ...';
    if (selected.query)
      return 'No matching articles';
    return showread ? null : 'You’re all caught up';
  };
  const all = useMemo(() => feeds
    .flatMap(feed => (articles[feed.url] || []).map((article, i) => ({...article, feed, key: article.id + i})))
    .sort((a, b) => b.date - a.date), [feeds, articles]);
  const query = selected.query?.toLowerCase();
  const items = !selected.url && !selected.category && !query ? all : all.filter(({title, excerpt, author, feed}) => query
    ? [title, excerpt, author, feed.title].some(value => value?.toLowerCase().includes(query))
    : (!selected.url || selected.url == feed.url) && (!selected.category || feed.tags?.includes(selected.category)));

  const active = current.id && (items.find(item => item.key === current.key && item.date === current.date)
    ?? items.find(item => item.feed.url === current.feed.url && item.id === current.id && item.date === current.date));
  const visible = showread ? items : items.filter(item => item === active || !read[item.id]);
  const fn = item => () => {
    if (current?.id == item.id) {
      props.mark(item.id, !read[item.id]);
      block = true;
    } else {
      if (!block && current?.id != null) props.mark(current.id, true);
      block = false;
    }
    open(item);
  };
  const step = n => open(visible[visible.indexOf(active) + n] || current);

  return <>
    <section class={`${compact ? 'compact' : ''} ${showread ? '' : 'hide'}`}>
      <Header {...props} items={items}/>
      <div class="list">
        {errors.length ? <span><b style="color: red">Error</b>: could not load <b>{errors.length === 1 ? errors[0].title : errors.length + ' feeds'}</b></span> : ''}
        {items.map(item =>
           <button key={item.key} class={`story ${read[item.id] ? 'seen' : 'unread'} ${item == active ? 'selected' : ''}`} onClick={fn(item)}>
             <Preview item={item} />
           </button>
        )}
        {empty() && <div class="notice">{empty()}</div>}
      </div>
    </section>
    <Article {...props} isread={read[current.id]} item={current} back={() => open({})} step={step}/>
  </>;
};
