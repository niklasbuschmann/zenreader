const format = new Intl.DateTimeFormat('en-US', {dateStyle: 'medium'}).format;

export default ({date}) => <time title={date ? new Date(date).toLocaleString() : ''}>{format(date)}</time>;
