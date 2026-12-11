const stringify = (title, feeds) => {
  const doc = new DOMParser().parseFromString('<opml version="1.0"><head><title/></head><body/></opml>', 'text/xml');
  doc.querySelector('title').textContent = title;
  const body = doc.querySelector('body');
  for (const feed of feeds) {
    const entry = body.appendChild(doc.createElement('outline'));
    entry.setAttribute('type', 'rss');
    entry.setAttribute('text', feed.title || feed.url);
    entry.setAttribute('title', feed.title || feed.url);
    entry.setAttribute('xmlUrl', feed.url);
    if (feed.tags?.length) entry.setAttribute('category', feed.tags.join(', '));
  }
  return new XMLSerializer().serializeToString(doc);
};

const parse = xml => {
  const doc = new DOMParser().parseFromString(xml, 'text/xml');
  if (doc.querySelector('parsererror')) return [];
  return Array.from(doc.querySelectorAll('outline[xmlUrl]'), element => ({
    title: element.getAttribute('title') || element.getAttribute('text') || element.getAttribute('xmlUrl'),
    url: element.getAttribute('xmlUrl'),
    tags: (element.getAttribute('category') || '').split(',').map(tag => tag.trim()).filter(Boolean)
  })).filter(feed => feed.url);
};

export {stringify, parse};
