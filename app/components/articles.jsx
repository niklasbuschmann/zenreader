import Article from './article.jsx';

const background = props => {
  if (!props.feeds.length)
    return 'Welcome';
  if (props.loading)
    return 'Loading ...';
  if (props.selected.length === 1 && !props.articles[props.selected[0]])
    return <>Loading feed from <a href={props.selected[0]}>{props.selected[0]}</a> failed</>;
  if (props.searching)
    return 'Nothing found ...';
  return 'No new articles available';
};

const articles = props => props.selected
  .flatMap(feed => props.articles[feed] || [])
  .filter(article => {
    if (props.searching)
      return ['title', 'author', 'content'].some(key => article[key]?.toLowerCase().includes(props.searching));
    return props.settings.showread || !props.read[article.id];
  })
  .sort((a, b) => b.date - a.date);

const Articles = props =>
  <div className="overflow grow">
    <For each={articles(props)} fallback={<h2 style="text-align: center">{background(props)}</h2>}>
      {article => <Article article={article} isread={props.read[article.id]} open={props.settings.layout} mark={props.mark} />}
    </For>
  </div>

export default Articles;
