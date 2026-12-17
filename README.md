# Zenreader

A lightweight RSS and Atom reader. [Live demo](https://niklasbuschmann.github.io/zenreader/public/).

```
git clone https://github.com/niklasbuschmann/zenreader.git
cd zenreader
npm install
node server.js
```

## Run locally

Supports `deno` and `bun`:

| Runtime | Install production dependencies | Start |
| --- | --- | --- |
| Node.js 24 | `npm install` | `node server.js` |
| Deno 2.9 | `deno install --prod --no-lock` | `deno run --allow-net --allow-env --allow-read --allow-write server.js` |
| Bun 1.4 | `bun install --production --no-save` | `bun server.js` |

Open [localhost:8080](http://localhost:8080). Zenreader tries your saved credentials or the default local account (`user` with an empty password). If the server rejects them, Zenreader opens its sign-in form.

For development, `npm run dev` starts the server and rebuilds the frontend on changes. Use `npm run build` for a one-off build.

## Accounts and storage

Account settings, subscriptions and read marks are saved with one `PATCH /api/`. Old browser-local state is not migrated; use OPML to move subscriptions.

List one entry per username in `users.json`. The default local account looks like this.

```json
[
  {"username": "user", "password": ""}
]
```

Keep the same usernames to retain access to existing SQLite data. To change a password, edit the existing entry and restart the server. After a successful sign-in, Zenreader remembers the username and password in this browser’s local storage.

Hono protects `/api/` with HTTP Basic Auth. It also protects `/feed/`; the reader shell is public. It binds to 127.0.0.1 by default; set `HOST` to change this. For remote use, replace the empty password and use HTTPS.

Zenreader uses the built-in `node:sqlite` module. The database defaults to `zenreader.db` in the working directory. Set `ZENREADER_DB` to an absolute path outside `public/` to keep data in a separate directory.
