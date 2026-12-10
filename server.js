const express = require('express');
const compression = require('compression');
const bodyParser = require('body-parser');
const basicAuth = require('express-basic-auth');
const storage = require('node-persist');
const feedapi = require('./feedapi.js');
const users = require('./users.json');

const app = express();
app.use(compression());
app.use('/', express.static('./public'));
app.use('/api/', bodyParser.json(), basicAuth({users}));

// Each account is a single stored object. Serialize its reads and writes.
const pending = new Map();
const withAccount = handler => (req, res) => {
  const name = req.auth.user;
  const previous = pending.get(name) ?? Promise.resolve();
  const request = previous.then(async () => {
    const account = await storage.getItem(name) ?? {};
    await handler(req, res, account);
  });
  pending.set(name, request.catch(() => {}));
  return request;
};

app.get('/api/', withAccount((req, res, account) => {
  res.json(account);
}));

app.put('/api/:key', withAccount(async (req, res, account) => {
  await storage.setItem(req.auth.user, {...account, [req.params.key]: req.body});
  res.send('success');
}));

app.get('/feed/:url', feedapi);

async function start() {
  await storage.init();
  const server = app.listen(process.argv[2] || process.env.PORT || 8080, () => {
    console.log(`Listening on port ${server.address().port}`);
  });
}

start().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
