const fs = require('fs');

let content = fs.readFileSync('server.ts', 'utf8');

content = content.replace(/\/\/ 1\. Try Unsplash first \(if API key is provided\)[\s\S]*?if \(unsplashImage\) return unsplashImage;/m, '');

const regexDest = /const destinationImagePromise = fetchUnsplashImage[\s\S]*?\n\s*\.then[\s\S]*?\n\s*\.catch[\s\S]*?;/m;
content = content.replace(regexDest, `const destinationImagePromise = fetchWikipediaImage(destination, true).then(url => url || "https://upload.wikimedia.org/wikipedia/commons/thumb/1/15/Hawa_Mahal_1.jpg/800px-Hawa_Mahal_1.jpg").catch(() => "https://upload.wikimedia.org/wikipedia/commons/thumb/1/15/Hawa_Mahal_1.jpg/800px-Hawa_Mahal_1.jpg");`);

fs.writeFileSync('server.ts', content);
