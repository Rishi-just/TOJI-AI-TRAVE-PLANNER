const fetchWithTimeout = async (url, options, timeout) => {
    return fetch(url, options);
}
async function fetchWikipediaImage(query, skipDestinationCheck = false) {
  try {
    const url = `https://commons.wikimedia.org/w/api.php?action=query&generator=search&gsrsearch=${encodeURIComponent(query)}&gsrnamespace=6&gsrlimit=1&prop=imageinfo&iiprop=url&format=json&origin=*`;
    const res = await fetchWithTimeout(url, {}, 2500);
    const data = await res.json();
    if (data && data.query && data.query.pages) {
      const pages = Object.values(data.query.pages);
      if (pages.length > 0) {
        const page = pages[0];
        if (page.imageinfo && page.imageinfo.length > 0) {
          return page.imageinfo[0].url;
        }
      }
    }
  } catch (err) {
  }
  return null;
}

fetchWikipediaImage("Tiger Safari in Ranthambore Forest").then(console.log);
fetchWikipediaImage("Colossal Ranthambore Fort").then(console.log);
fetchWikipediaImage("Padam Talao Lake").then(console.log);
fetchWikipediaImage("Kachida Valley").then(console.log);
