const fs = require('fs');
let content = fs.readFileSync('server.ts', 'utf8');

const fallbackFunc = `const FALLBACK_IMAGES = [
  "https://images.unsplash.com/photo-1599661559905-236b58607dc9?q=80&w=1000&auto=format&fit=crop",
  "https://images.unsplash.com/photo-1477587458883-47145ed94245?q=80&w=1000&auto=format&fit=crop",
  "https://images.unsplash.com/photo-1590050752117-238cb0fb12b1?q=80&w=1000&auto=format&fit=crop",
  "https://images.unsplash.com/photo-1533519808465-b7470f5e7144?q=80&w=1000&auto=format&fit=crop",
  "https://images.unsplash.com/photo-1564507592228-0bb0ee57488c?q=80&w=1000&auto=format&fit=crop"
];
let fallbackIdx = 0;
function getNextFallbackImage() {
  const img = FALLBACK_IMAGES[fallbackIdx % FALLBACK_IMAGES.length];
  fallbackIdx++;
  return img;
}

async function fetchActivityImage`;

content = content.replace('async function fetchActivityImage', fallbackFunc);
fs.writeFileSync('server.ts', content);
