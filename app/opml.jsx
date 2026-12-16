const parseTags = text => (text || '').split(',').map(tag => tag.trim()).filter(Boolean);

const escape = value => String(value).replace(/[&<>"]/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'})[c]);

const stringify = (title, feeds) => `<opml version="1.0">
  <head><title>${escape(title)}</title></head>
  <body>
    ${feeds.map(({title, url, tags}) => {
      const label = escape(title || url);
      return `<outline type="rss" text="${label}" title="${label}" xmlUrl="${escape(url)}"${tags?.length ? ` category="${escape(tags.join(', '))}"` : ''}/>`;
    }).join('\n')}
  </body>
</opml>`;

const parse = xml => {
  const doc = new DOMParser().parseFromString(xml, 'text/xml');
  if (doc.querySelector('parsererror')) return [];
  return Array.from(doc.querySelectorAll('outline[xmlUrl]'), element => ({
    title: element.getAttribute('title') || element.getAttribute('text') || element.getAttribute('xmlUrl'),
    url: element.getAttribute('xmlUrl'),
    tags: parseTags(element.getAttribute('category'))
  })).filter(({url}) => url);
};

export {stringify, parse, parseTags};
