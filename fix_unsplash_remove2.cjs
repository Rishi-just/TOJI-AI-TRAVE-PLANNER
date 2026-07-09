const fs = require('fs');

let content = fs.readFileSync('server.ts', 'utf8');

// Replace the first destinationImagePromise assignment:
content = content.replace(/const destinationImagePromise = fetchUnsplashImage[\s\S]*?\n\s*\.then[\s\S]*?\n\s*\.then[\s\S]*?;/, `const destinationImagePromise = fetchWikipediaImage(destination + " city landmarks")
      .then(url => url || "https://upload.wikimedia.org/wikipedia/commons/thumb/4/41/East_facade_Hawa_Mahal_Jaipur_from_ground_level_%28July_2022%29_-_img_01.jpg/960px-East_facade_Hawa_Mahal_Jaipur_from_ground_level_%28July_2022%29_-_img_01.jpg");`);

// And remove the fetchUnsplashImage function block
content = content.replace(/async function fetchUnsplashImage[\s\S]*?\}[\s\n]*?(?=const fetchWithTimeout)/m, '');

fs.writeFileSync('server.ts', content);
