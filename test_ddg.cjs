const { image_search } = require('duckduckgo-images-api');
image_search({ query: "Kota Garh City Palace", moderate: true }).then(results => {
  console.log(results.slice(0, 3));
}).catch(console.error);
