const https = require('https');
async function searchImage(query) {
  const url = `https://duckduckgo.com/i.js?q=${encodeURIComponent(query)}&o=json`;
  return new Promise((resolve, reject) => {
    https.get(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36',
        'Accept': 'application/json, text/javascript, */*; q=0.01',
        'Referer': 'https://duckduckgo.com/'
      }
    }, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        console.log("Status:", res.statusCode);
        if (res.statusCode === 403) {
            console.log("Forbidden");
            // we need the vqd token first
        }
        resolve(data.substring(0, 500));
      });
    }).on('error', reject);
  });
}
searchImage("Kota Garh City Palace");
