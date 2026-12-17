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
const login = some(basicAuth({...first, onAuthSuccess: (c, name) => c.set('user', name)}, ...others), c => c.body(null, 401));

const Database = sqlite.Database ?? sqlite.DatabaseSync;
const db = new Database(process.env.ZENREADER_DB || 'zenreader.db');
db.exec('CREATE TABLE IF NOT EXISTS account (user TEXT PRIMARY KEY, data TEXT NOT NULL) WITHOUT ROWID');
const read = db.prepare('SELECT data FROM account WHERE user = ?');
const save = db.prepare(`
  INSERT INTO account VALUES (?, json(?))
  ON CONFLICT (user) DO UPDATE SET data = json_patch(account.data, excluded.data)
`);

app.get('/api', login, c => c.body(read.get(c.get('user'))?.data || '{}', 200, {'Content-Type': 'application/json', 'Cache-Control': 'no-store'}));

app.patch('/api', login, bodyLimit({maxSize: 100 * 1024}), async c => {
  const patch = await c.req.json().catch(() => null);
  if (!patch || typeof patch !== 'object' || Array.isArray(patch)) return c.body(null, 400);
  save.run(c.get('user'), JSON.stringify(patch));
  return c.body(null, 204);
});

app.get('/feed/:url', login, feedapi);
app.use(serveStatic({root: './public'}));

const server = serve({fetch: app.fetch, hostname: process.env.HOST || '127.0.0.1', port: Number(process.env.PORT || 8080)}, res => {
  console.log(`Listening on ${res.address}:${res.port}`);
});
server.on('close', () => db.close());

if (process.argv[2] === '--dev')
  import('vite').then(vite => vite.build({build: {watch: {}}}));
