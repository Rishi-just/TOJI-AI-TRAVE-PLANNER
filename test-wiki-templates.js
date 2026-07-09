async function fetchWikipediaImage(query) {
  try {
    const url = `https://en.wikipedia.org/w/api.php?action=query&generator=search&gsrsearch=${encodeURIComponent(query)}&gsrlimit=1&prop=pageimages&piprop=original|thumbnail&pithumbsize=800&format=json&origin=*`;
    const res = await fetch(url);
    const data = await res.json();
    if (data && data.query && data.query.pages) {
      const pages = Object.values(data.query.pages);
      if (pages.length > 0) {
        const page = pages[0];
        if (page.original && page.original.source) {
          return page.original.source;
        } else if (page.thumbnail && page.thumbnail.source) {
          return page.thumbnail.source;
        }
      }
    }
  } catch (err) {
    console.error("Wiki image error:", err);
  }
  return undefined;
}

async function run() {
  const dests = ['Taj Mahal', 'Udaipur City Palace', 'Thar Desert India'];
  for (const d of dests) {
    console.log(d, await fetchWikipediaImage(d));
  }
}
run();
