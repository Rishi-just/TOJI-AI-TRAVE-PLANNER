const fs = require('fs');
let content = fs.readFileSync('server.ts', 'utf8');

const fetchGooglePlacesImage = `
async function fetchGooglePlacesImage(query: string): Promise<string | undefined> {
  const apiKey = process.env.GOOGLE_MAPS_PLATFORM_KEY;
  if (!apiKey) return undefined;

  try {
    const searchUrl = 'https://places.googleapis.com/v1/places:searchText';
    const searchRes = await fetchWithTimeout(searchUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Goog-Api-Key': apiKey,
        'X-Goog-FieldMask': 'places.photos'
      },
      body: JSON.stringify({ textQuery: query })
    }, 3000);

    const searchData = await searchRes.json();
    if (searchData && searchData.places && searchData.places.length > 0) {
      const place = searchData.places[0];
      if (place.photos && place.photos.length > 0) {
        const photoName = place.photos[0].name;
        const photoUrl = \`https://places.googleapis.com/v1/\${photoName}/media?maxHeightPx=800&maxWidthPx=1200&key=\${apiKey}&skipHttpRedirect=true\`;
        const photoRes = await fetchWithTimeout(photoUrl, {}, 3000);
        const photoData = await photoRes.json();
        if (photoData && photoData.photoUri) {
          return photoData.photoUri;
        }
      }
    }
  } catch (err) {
    // console.error("Google Places API error:", err);
  }
  return undefined;
}
`;

content = content.replace('async function fetchWikipediaImage', fetchGooglePlacesImage + '\nasync function fetchWikipediaImage');

content = content.replace(
  /\/\/ If Unsplash API key is configured, use it for best results/,
  `// Option 1: Google Places API (New) - highly accurate place images
  if (process.env.GOOGLE_MAPS_PLATFORM_KEY) {
    const googleImage = await fetchGooglePlacesImage(query);
    if (googleImage) return googleImage;
  }

  // Option 2: Unsplash API for aesthetic fallback if configured`
);

fs.writeFileSync('server.ts', content);
