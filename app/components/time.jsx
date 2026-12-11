import {createSignal} from 'solid-js';

const [now, setNow] = createSignal(Date.now());
setInterval(() => setNow(Date.now()), 30_000);

const format = new Intl.RelativeTimeFormat('en');
const seconds = {year: 31536000, month: 2592000, week: 604800, day: 86400, hour: 3600, minute: 60};

function relative(delta) {
  const unit = Object.keys(seconds).find(key => Math.abs(delta) >= seconds[key]);
  if (!unit) return 'just now';
  return format.format(Math.sign(delta) * Math.round(Math.abs(delta) / seconds[unit]), unit);
}

export default props =>
  <time class={props.className} dateTime={props.time.toISOString()} title={props.time.toLocaleString()}>
    {relative((props.time - now()) / 1000)}
  </time>;
