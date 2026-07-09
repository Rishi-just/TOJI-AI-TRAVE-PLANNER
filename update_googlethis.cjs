const fs = require('fs');
let content = fs.readFileSync('server.ts', 'utf8');

if (!content.includes("import google from 'googlethis';")) {
  content = content.replace(
    "import dotenv from 'dotenv';",
    "import dotenv from 'dotenv';\n// @ts-ignore\nimport google from 'googlethis';"
  );
}

const newImageFetch = `async function fetchGoogleImageSearch(query: string): Promise<string | undefined> {
  try {
    const images = await google.image(query, { safe: false });
    if (images && images.length > 0) {
      // Return the direct URL of the first image
      return images[0].url;
    }
  } catch (err) {
    console.log("Google Image Search error:", err);
  }
  return undefined;
}

async function fetchActivityImage(activityName: string, destinationName: string): Promise<string> {
  const query = activityName.replace(/^(Explore|Visit|See|Discover|Experience|Tour|Go to|Walk through|Enjoy|Attend|Watch|Shop at|Relax at|Hike|Trek) /i, "") + " " + destinationName + " India tourist";
  
  if (process.env.GOOGLE_MAPS_PLATFORM_KEY) {
    const googleImage = await fetchGooglePlacesImage(query);
    if (googleImage) return googleImage;
  }
  
  // Use googlethis as primary/fallback Google Image search
  const searchImage = await fetchGoogleImageSearch(query);
  if (searchImage) return searchImage;
  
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
  
  const searchImage = await fetchGoogleImageSearch(destinationName + " India skyline city");
  if (searchImage) return searchImage;
  
  return getNextFallbackImage();
}`;

content = content.replace(/async function fetchActivityImage[\s\S]*?return getNextFallbackImage\(\);\n}/m, newImageFetch);

fs.writeFileSync('server.ts', content);
