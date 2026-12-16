const paths = {
  'toggle-on': 'M8 5.5h8a6.5 6.5 0 0 1 0 13H8a6.5 6.5 0 0 1 0-13ZM16 6.5a5.5 5.5 0 1 0 0 11 5.5 5.5 0 1 0 0-11Z',
  'toggle-off': 'M8 5.5h8a6.5 6.5 0 0 1 0 13H8a6.5 6.5 0 0 1 0-13Z',
  search: 'M18 10.5A7.5 7.5 0 1 1 3 10.5a7.5 7.5 0 0 1 15 0Zm-2.2 5.3L21 21',
  all: 'M3 13 6 4h12l3 9v6a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1v-6h5l1.5 3h5l1.5-3h5M3 13 6 4',
  plus: 'M5 12h14M12 5v14', minus: 'M5 12h14', close: 'M6 6l12 12M6 18 18 6',
  settings: 'm9.5 4 .6-2h3.8l.6 2 2 .9 2-.9L21 7l-.9 2 .8 1.8 1.1.4v2.6l-1.6.7-.7 1.7.7 2-2.7 2.6-2-.9-1.6.6-.6 1.5h-3l-.7-1.7-2-.8-2 .7-2.5-2.8.9-1.8-.7-1.8L2 13v-3l2-.7.7-1.9-.8-1.9L6.5 3l1.6 1.4ZM15.6 12a3.6 3.6 0 1 1-7.2 0 3.6 3.6 0 1 1 7.2 0',
  sun: 'M17 12a5 5 0 1 1-10 0 5 5 0 0 1 10 0ZM12 1v2m0 18v2M1 12h2m18 0h2M4.2 4.2l1.5 1.5m12.6 12.6 1.5 1.5M4.2 19.8l1.5-1.5M18.3 5.7l1.5-1.5',
  moon: 'M20.9 13A9 9 0 0 1 11 3a9 9 0 1 0 9.9 10Z',
  checks: 'M2 12.5 6.5 17.5 16 6.5M10 15.25 12 17.5 22 6.5',
  compact: 'M3 5h.5M8 5h13M8 9h8M3 15h.5M8 15h13M8 19h8',
  comfortable: 'M3 5h.5M8 5h13M3 12h.5M8 12h13M3 19h.5M8 19h13',
  up: 'm6 15 6-6 6 6', down: 'm6 9 6 6 6-6', back: 'm15 6-6 6 6 6',
  expand: 'M9 4H4v5m11-5h5v5M4 15v5h5m6 0h5v-5',
  shrink: 'M4 9h5V4m6 0v5h5M4 15h5v5m6 0v-5h5',
  unread: 'M21 12a9 9 0 1 1-9-9',
  read: 'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0ZM8 12l2.75 2.75L16.5 9',
  menu: 'M3 5h18M3 12h18M3 19h18',
  edit: 'M15 5l4 4M4 16 17 3q1-1 2 0l2 2q1 1 0 2L8 20l-5 1Z',
  trash: 'M3 6h18M9 6V3h6v3M5.5 6l1 13a2 2 0 0 0 2 2h7a2 2 0 0 0 2-2l1-13M10 10v7m4-7v7',
  tag: 'M3 4v8l9 9 9-9-9-9H4ZM8 8h.1',
  download: 'M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5',
  upload: 'M12 15V3m-5 5 5-5 5 5M4 15v5h16v-5',
  rss: 'M4 4a16 16 0 0 1 16 16M4 10a10 10 0 0 1 10 10M4 18a1 1 0 1 0 2 0 1 1 0 1 0-2 0',
  check: 'm4 12 5 5L20 6'
};

export const Icon = ({name}) => <svg class="icon" viewBox="0 0 24 24" fill={name === 'toggle-on' ? 'currentColor' : 'none'} stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
  <path d={paths[name]} />
  {name === 'toggle-off' && <circle cx="8" cy="12" r="3" fill="currentColor" />}
  {name === 'unread' && <circle cx="18.5" cy="5.5" r="2.5" fill="currentColor" />}
</svg>;

export const Tool = ({icon, label, title, active, class: extra, children, ...button}) =>
  <button type="button" class={extra ? 'tool ' + extra : 'tool'} title={title || label}
    aria-label={label} aria-pressed={active?.toString()} {...button}>
    {children || <Icon name={icon} />}
  </button>;

export const Badge = ({feed}) => <span class="badge" aria-hidden="true">
  {feed.title?.[0]?.toUpperCase() || <Icon name="rss"/>}
</span>;
