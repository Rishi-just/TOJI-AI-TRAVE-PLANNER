async function searchWikiText(query) {
  // First search for the most relevant wikipedia page
  const searchUrl = `https://en.wikipedia.org/w/api.php?action=query&list=search&srsearch=${encodeURIComponent(query)}&utf8=&format=json&srlimit=1`;
  const res = await fetch(searchUrl);
  const data = await res.json();
  if (data.query && data.query.search && data.query.search.length > 0) {
    const title = data.query.search[0].title;
    // Then get the image for that page
    const pageUrl = `https://en.wikipedia.org/w/api.php?action=query&titles=${encodeURIComponent(title)}&prop=pageimages&format=json&pithumbsize=1000`;
    const pageRes = await fetch(pageUrl);
    const pageData = await pageRes.json();
    const pages = Object.values(pageData.query.pages);
    if (pages.length > 0 && pages[0].thumbnail) {
      console.log(`Query: ${query} -> Image: ${pages[0].thumbnail.source}`);
      return;
    }
  }
  console.log(`Query: ${query} -> No image found`);
}

async function run() {
  await searchWikiText("Kota Garh City Palace");
  await searchWikiText("Brijvilas Palace Museum Kota");
  await searchWikiText("Rampura Bazaar Kota");
}
run();
