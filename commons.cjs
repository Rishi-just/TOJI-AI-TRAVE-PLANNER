const https = require('https');
async function search(query) {
  const url = `https://commons.wikimedia.org/w/api.php?action=query&list=search&srsearch=${encodeURIComponent(query)}&utf8=&format=json&srnamespace=6&srlimit=1`;
  return new Promise(resolve => {
    https.get(url, { headers: { 'User-Agent': 'Aura/1.0' } }, res => {
      let data = ''; res.on('data', c => data+=c);
      res.on('end', async () => {
        try {
          const js = JSON.parse(data);
          if (js.query.search.length > 0) {
            const title = js.query.search[0].title;
            const imgUrl = `https://commons.wikimedia.org/w/api.php?action=query&titles=${encodeURIComponent(title)}&prop=imageinfo&iiprop=url&iiurlwidth=1000&format=json`;
            https.get(imgUrl, { headers: { 'User-Agent': 'Aura/1.0' } }, res2 => {
              let data2 = ''; res2.on('data', c => data2+=c);
              res2.on('end', () => {
                try {
                  const js2 = JSON.parse(data2);
                  const pages = Object.values(js2.query.pages);
                  resolve(pages[0].imageinfo[0].thumburl);
                } catch(e) { resolve(null); }
              });
            });
          } else { resolve(null); }
        } catch(e) { resolve(null); }
      });
    });
  });
}
async function run() {
  console.log("Kota Garh Palace:", await search("Kota Garh Palace"));
  console.log("Brijvilas Palace Museum:", await search("Brijvilas Palace"));
  console.log("Kota Museum:", await search("Kota Museum"));
  console.log("Rampura Bazaar:", await search("Rampura Bazaar"));
  console.log("Kota market:", await search("Kota market"));
  console.log("Seven Wonders Park Kota:", await search("Seven Wonders Park Kota"));
  console.log("Jagmandir Kota:", await search("Jagmandir Kota"));
  console.log("Garadia Mahadev:", await search("Garadia Mahadev"));
  console.log("Chambal Garden:", await search("Chambal Garden"));
}
run();
