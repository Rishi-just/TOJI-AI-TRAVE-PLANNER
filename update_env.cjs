const fs = require('fs');
let env = fs.readFileSync('.env.example', 'utf8');

if (!env.includes('GOOGLE_MAPS_PLATFORM_KEY')) {
  env += `\n# GOOGLE_MAPS_PLATFORM_KEY: Required for accurate place images in itineraries\n# Get your key at https://developers.google.com/maps/documentation/places/web-service/get-api-key\nGOOGLE_MAPS_PLATFORM_KEY="YOUR_GOOGLE_MAPS_PLATFORM_KEY"\n`;
}

fs.writeFileSync('.env.example', env);
