const https = require('https');
async function wiki(query) {
  const url = `https://en.wikipedia.org/w/api.php?action=query&list=search&srsearch=${encodeURIComponent(query)}&utf8=&format=json&srlimit=3`;
  return new Promise((resolve) => {
    https.get(url, { headers: { 'User-Agent': 'AuraTravelPlanner/1.0 (test@example.com)' } }, (res) => {
      let data = ''; res.on('data', c => data+=c);
      res.on('end', () => {
        try {
          const js = JSON.parse(data);
          resolve(js.query.search.map(s => s.title));
        } catch(e) { resolve([]); }
      });
    });
  });
}
async function run() {
  console.log("Kota Garh City Palace:", await wiki("Kota Garh City Palace"));
  console.log("Brijvilas Palace Museum:", await wiki("Brijvilas Palace Museum"));
  console.log("Brijvilas:", await wiki("Brijvilas"));
  console.log("Rampura Bazaar Kota:", await wiki("Rampura Bazaar Kota"));
  console.log("Seven Wonders Park Kota:", await wiki("Seven Wonders Park Kota"));
  console.log("Jagmandir Palace Kota:", await wiki("Jagmandir Palace Kota"));
  console.log("Garadia Mahadev Temple:", await wiki("Garadia Mahadev Temple"));
}
run();
