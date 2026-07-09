const fs = require('fs');
let content = fs.readFileSync('server.ts', 'utf8');

const replacement = `async function fetchDestinationImage(destinationName: string): Promise<string> {
  const norm = destinationName.toLowerCase();
  for (const [key, url] of Object.entries(FAMOUS_INDIAN_DESTINATIONS_IMAGES)) {
    if (norm.includes(key)) {
      return url;
    }
  }

  if (process.env.GOOGLE_MAPS_PLATFORM_KEY) {
    const googleImage = await fetchGooglePlacesImage(destinationName);
    if (googleImage) return googleImage;
  }
  
  const searchImage = await fetchGoogleImageSearch(destinationName + " India city landmarks");
  if (searchImage) return searchImage;

  return getNextFallbackImage();
}`;

content = content.replace(/async function fetchDestinationImage[\s\S]*?return getNextFallbackImage\(\);\n}/m, replacement);

fs.writeFileSync('server.ts', content);
