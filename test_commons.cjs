const fetch = require('node-fetch');
async function run() {
  const query = "Kota Garh Palace";
  const commonsUrl = `https://commons.wikimedia.org/w/api.php?action=query&list=search&srsearch=${encodeURIComponent(query)}&utf8=&format=json&srnamespace=6&srlimit=1`;
  const commonsRes = await fetch(commonsUrl, { headers: { 'User-Agent': 'AuraTravelPlanner/1.0 (contact@example.com)' } });
  const commonsData = await commonsRes.json();
  if (commonsData && commonsData.query && commonsData.query.search && commonsData.query.search.length > 0) {
    const title = commonsData.query.search[0].title;
    console.log("Title:", title);
    const imgUrl = `https://commons.wikimedia.org/w/api.php?action=query&titles=${encodeURIComponent(title)}&prop=imageinfo&iiprop=url&iiurlwidth=1000&format=json`;
    const imgRes = await fetch(imgUrl, { headers: { 'User-Agent': 'AuraTravelPlanner/1.0 (contact@example.com)' } });
    const imgData = await imgRes.json();
    if (imgData && imgData.query && imgData.query.pages) {
        const pages = Object.values(imgData.query.pages);
        if (pages.length > 0 && pages[0].imageinfo && pages[0].imageinfo.length > 0) {
            console.log("URL:", pages[0].imageinfo[0].thumburl || pages[0].imageinfo[0].url);
        }
    }
  }
}
run();
