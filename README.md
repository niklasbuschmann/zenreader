# Zenreader

### Installation

Install [Git](https://git-scm.com/book/en/v2/Getting-Started-Installing-Git) and [Node.js](https://nodejs.org/en/download/package-manager/) 20.19 or later, then run

```
git clone https://github.com/niklasbuschmann/zenreader.git
cd zenreader
npm install
node server.js 8080
```

The built frontend is included in `public/`. After editing `app/`, use `npm run build` to rebuild once or `npm run watch` to rebuild on changes.

The server reads up to 16 MiB of decompressed XML per feed and allows 30 seconds for the download.

### Using rss2json

If the Node backend is unavailable, Zenreader uses [rss2json](https://rss2json.com/docs) to fetch up to 10 articles per feed.
This mode saves subscriptions, settings and read marks in your browser. Use OPML to copy subscriptions from your Node account.
For static hosting, serve `public/`.

### Users

The installation comes preconfigured for a single default user named `user` with an empty password.
To change the credentials, edit `users.json` and restart the Node server.
If the server rejects the default or saved credentials, Zenreader opens the sign-in form. Enter the username and password configured in `users.json`.

### Server

[PM2](https://pm2.keymetrics.io/) can be used to automatically launch on boot:

```
npm install pm2 -g
pm2 start server.js
pm2 save
pm2 startup
```

### Screenshots

![screenshot](https://github.com/user-attachments/assets/8e5b7b53-acc8-49f5-a986-ada9bae85323)
![screenshot](https://github.com/user-attachments/assets/b79d60f1-de06-48a5-b267-4fb3ea5bc93f)
