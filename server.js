import {Hono} from 'hono';
import {serve} from '@hono/node-server';
import {serveStatic} from '@hono/node-server/serve-static';
import {basicAuth} from 'hono/basic-auth';
import {bodyLimit} from 'hono/body-limit';
import {some} from 'hono/combine';
import * as sqlite from 'node:sqlite';
import feedapi from './feedapi.js';
import users from './users.json' with {type: 'json'};

const [first, ...others] = users;
const app = new Hono({strict: false});
const auth = basicAuth({...first, onAuthSuccess: (c, name) => c.set('user', name)}, ...others);

// A bare 401 lets Zenreader show its own sign-in dialog.
const login = some(auth, c => c.body(null, 401));
app.use('/api/*', login);
app.use('/feed/*', login);

const Database = sqlite.Database ?? sqlite.DatabaseSync;
const db = new Database(process.env.ZENREADER_DB || 'zenreader.db');
db.exec('PRAGMA busy_timeout = 5000');
db.exec(`CREATE TABLE IF NOT EXISTS account (
  user TEXT, key TEXT, value TEXT NOT NULL, PRIMARY KEY (user, key)
) WITHOUT ROWID`);

const read = db.prepare('SELECT key, value FROM account WHERE user = ?');
const save = db.prepare(`INSERT INTO account (user, key, value) VALUES (?, ?, ?)
  ON CONFLICT (user, key) DO UPDATE SET value = excluded.value`);

app.get('/api', c => {
  c.header('Cache-Control', 'no-store');
  const rows = read.all(c.get('user'));
  return c.json(Object.fromEntries(rows.map(({key, value}) => [key, JSON.parse(value)])));
});

app.put('/api/:key', bodyLimit({maxSize: 100 * 1024}), async c => {
  const value = await c.req.json().catch(() => undefined);
  if (value === undefined) return c.body(null, 400);
  save.run(c.get('user'), c.req.param('key'), JSON.stringify(value));
  return c.text('success');
});

app.get('/feed/:url', feedapi);
app.use(serveStatic({root: './public'}));

const server = serve({fetch: app.fetch, port: process.env.PORT || 8080}, ({port}) => {
  console.log(`Listening on port ${port}`);
});
server.on('close', () => db.close());

if (process.argv[2] === '--dev') {
  const { build } = await import('vite');
  await build({
    build: {
      watch: {}
    }
  });
}
