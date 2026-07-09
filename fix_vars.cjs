const fs = require('fs');
let content = fs.readFileSync('server.ts', 'utf8');

const missingVars = `const FALLBACK_IMAGES = [
  "https://upload.wikimedia.org/wikipedia/commons/thumb/4/41/East_facade_Hawa_Mahal_Jaipur_from_ground_level_%28July_2022%29_-_img_01.jpg/960px-East_facade_Hawa_Mahal_Jaipur_from_ground_level_%28July_2022%29_-_img_01.jpg",
  "https://upload.wikimedia.org/wikipedia/commons/thumb/8/8a/Seven_Wonders_Park_Kota_Rajasthan.jpg/960px-Seven_Wonders_Park_Kota_Rajasthan.jpg",
  "https://upload.wikimedia.org/wikipedia/commons/thumb/6/69/Udaipur_City_Palace.jpg/960px-Udaipur_City_Palace.jpg",
  "https://upload.wikimedia.org/wikipedia/commons/thumb/e/e6/Patwon_ki_haveli_18.jpg/960px-Patwon_ki_haveli_18.jpg",
  "https://upload.wikimedia.org/wikipedia/commons/thumb/d/d0/Pushkar.jpg/960px-Pushkar.jpg",
  "https://upload.wikimedia.org/wikipedia/commons/thumb/b/b3/Taj_Mahal_Palace_Hotel_photo.jpg/960px-Taj_Mahal_Palace_Hotel_photo.jpg",
  "https://upload.wikimedia.org/wikipedia/commons/thumb/2/2f/The_Coral_Reef_at_the_Andaman_Islands.jpg/960px-The_Coral_Reef_at_the_Andaman_Islands.jpg",
  "https://upload.wikimedia.org/wikipedia/commons/thumb/a/a6/Dharamshala_03_%28Cropped%29.jpg/960px-Dharamshala_03_%28Cropped%29.jpg"
];
let fallbackIdx = 0;
function getNextFallbackImage() {
  const img = FALLBACK_IMAGES[fallbackIdx % FALLBACK_IMAGES.length];
  fallbackIdx++;
  return img;
}
const usedImages = new Set();
`;

content = content.replace('async function fetchActivityImage', missingVars + '\nasync function fetchActivityImage');
fs.writeFileSync('server.ts', content);
