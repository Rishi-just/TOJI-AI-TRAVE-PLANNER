const fs = require('fs');
let content = fs.readFileSync('server.ts', 'utf8');

const newImageFetch = `async function fetchActivityImage(activityName: string, destinationName: string): Promise<string> {
  const query = activityName.replace(/^(Explore|Visit|See|Discover|Experience|Tour|Go to|Walk through|Enjoy|Attend|Watch|Shop at|Relax at|Hike|Trek) /i, "") + " " + destinationName;
  
  if (process.env.GOOGLE_MAPS_PLATFORM_KEY) {
    const googleImage = await fetchGooglePlacesImage(query);
    if (googleImage) return googleImage;
  }
  
  return getNextFallbackImage();
}

async function fetchDestinationImage(destinationName: string): Promise<string> {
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
  
  return getNextFallbackImage();
}`;

content = content.replace(/async function fetchWikipediaImage[\s\S]*?return ensureUnique\(getNextFallbackImage\(\)\);\n}/m, newImageFetch);

fs.writeFileSync('server.ts', content);
