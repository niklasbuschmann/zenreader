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

const Database = sqlite.Database ?? sqlite.DatabaseSync;
const db = new Database(process.env.ZENREADER_DB || 'zenreader.db');
db.exec(`
  PRAGMA busy_timeout = 5000;
  CREATE TABLE IF NOT EXISTS account (user TEXT, key TEXT, value TEXT NOT NULL, PRIMARY KEY (user, key)) WITHOUT ROWID;
`);
const read = db.prepare('SELECT json_group_object(key, json(value)) AS data FROM account WHERE user = ?');
const save = db.prepare(`
  INSERT INTO account SELECT ?, key, json_each.json -> fullkey FROM json_each(?)
  WHERE key IN ('feeds', 'read', 'settings')
  ON CONFLICT (user, key) DO UPDATE SET value = excluded.value
`);

app.get('/api', login, c => c.body(read.get(c.get('user')).data, 200, {
  'Content-Type': 'application/json',
  'Cache-Control': 'no-store'
}));

app.patch('/api', login, bodyLimit({maxSize: 100 * 1024}), async c => {
  const patch = await c.req.json().catch(() => null);
  if (!patch || typeof patch !== 'object' || Array.isArray(patch)) return c.body(null, 400);
  save.run(c.get('user'), JSON.stringify(patch));
  return c.body(null, 204);
});

app.get('/feed/:url', login, feedapi);
app.use(serveStatic({root: './public'}));

const server = serve({fetch: app.fetch, hostname: process.env.HOST || '127.0.0.1', port: Number(process.env.PORT || 8080)}, ({port}) => {
  console.log(`Listening on port ${port}`);
});
server.on('close', () => db.close());

if (process.argv[2] === '--dev') {
  const {build} = await import('vite');
  await build({build: {watch: {}}});
}
