const fs = require('fs');
let content = fs.readFileSync('server.ts', 'utf8');

// I accidentally replaced all wikimedia urls with the same unsplash url.
// Let's replace the block of FAMOUS_INDIAN_DESTINATIONS_IMAGES
const blockStart = content.indexOf('const FAMOUS_INDIAN_DESTINATIONS_IMAGES');
const blockEnd = content.indexOf('};', blockStart) + 2;

const newBlock = `const FAMOUS_INDIAN_DESTINATIONS_IMAGES: Record<string, string> = {
  jaipur: "https://images.unsplash.com/photo-1477587458883-47145ed94245?q=80&w=1000&auto=format&fit=crop",
  udaipur: "https://images.unsplash.com/photo-1599661559905-236b58607dc9?q=80&w=1000&auto=format&fit=crop",
  jodhpur: "https://images.unsplash.com/photo-1590050752117-238cb0fb12b1?q=80&w=1000&auto=format&fit=crop",
  jaisalmer: "https://images.unsplash.com/photo-1533519808465-b7470f5e7144?q=80&w=1000&auto=format&fit=crop",
  agra: "https://images.unsplash.com/photo-1564507592228-0bb0ee57488c?q=80&w=1000&auto=format&fit=crop",
  munnar: "https://images.unsplash.com/photo-1593693397690-362bcbb3161c?q=80&w=1000&auto=format&fit=crop",
  ladakh: "https://images.unsplash.com/photo-1620023605273-0370d06114eb?q=80&w=1000&auto=format&fit=crop",
  goa: "https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?q=80&w=1000&auto=format&fit=crop",
  varanasi: "https://images.unsplash.com/photo-1561361513-2d000a50f0dc?q=80&w=1000&auto=format&fit=crop",
  delhi: "https://images.unsplash.com/photo-1587474260584-136574528ed5?q=80&w=1000&auto=format&fit=crop",
  mumbai: "https://images.unsplash.com/photo-1529253355930-ddbe423a2ac7?q=80&w=1000&auto=format&fit=crop",
  kota: "https://images.unsplash.com/photo-1582650742880-1a134a6a0b77?q=80&w=1000&auto=format&fit=crop"
};`;

content = content.substring(0, blockStart) + newBlock + content.substring(blockEnd);

const themeStart = content.indexOf('const ACTIVITY_THEME_IMAGES');
const themeEnd = content.indexOf('];', themeStart) + 2;

const newTheme = `const ACTIVITY_THEME_IMAGES = [
  { keywords: ["boat", "cruise", "lake", "river", "water"], url: "https://images.unsplash.com/photo-1599661559905-236b58607dc9?q=80&w=1000&auto=format&fit=crop" },
  { keywords: ["palace", "fort", "castle", "heritage"], url: "https://images.unsplash.com/photo-1477587458883-47145ed94245?q=80&w=1000&auto=format&fit=crop" },
  { keywords: ["market", "bazaar", "shopping"], url: "https://images.unsplash.com/photo-1533519808465-b7470f5e7144?q=80&w=1000&auto=format&fit=crop" },
  { keywords: ["restaurant", "food", "dining"], url: "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?q=80&w=1000&auto=format&fit=crop" },
  { keywords: ["temple", "mandir", "shrine"], url: "https://images.unsplash.com/photo-1561361513-2d000a50f0dc?q=80&w=1000&auto=format&fit=crop" },
  { keywords: ["nature", "park", "garden"], url: "https://images.unsplash.com/photo-1593693397690-362bcbb3161c?q=80&w=1000&auto=format&fit=crop" }
];`;

content = content.substring(0, themeStart) + newTheme + content.substring(themeEnd);

fs.writeFileSync('server.ts', content);
