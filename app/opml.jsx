const stringify = (title, feeds) =>
`<opml version="1.0">
  <head>
    <title>${title}</title>
  </head>
  <body>
    ${feeds.map(feed => `<outline text="${feed.title}" title="${feed.title}" type="rss" xmlUrl="${feed.url}" />`).join('')}
  </body>
</opml>`;

const parse = xml => {
  const doc = new DOMParser().parseFromString(xml, 'text/xml');
  return Array.from(doc.querySelectorAll('outline[xmlUrl]'), element => ({
    title: element.getAttribute('title') || element.getAttribute('text'),
    url: element.getAttribute('xmlUrl'),
    tags: []
  })).filter(feed => feed.url);
};

export {stringify, parse};
