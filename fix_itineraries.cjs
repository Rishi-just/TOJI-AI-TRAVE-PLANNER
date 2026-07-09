const fs = require('fs');
let content = fs.readFileSync('src/pages/Itineraries.tsx', 'utf8');

const newFamous = `const FAMOUS_ATTRACTIONS_IMAGES: Record<string, string> = {
  "pichola": "https://upload.wikimedia.org/wikipedia/commons/thumb/9/9f/Lake_Pichola_Udaipur_Rajasthan_India.jpg/960px-Lake_Pichola_Udaipur_Rajasthan_India.jpg",
  "jag mandir": "https://upload.wikimedia.org/wikipedia/commons/thumb/8/83/Jag_Mandir%2C_Udaipur.jpg/960px-Jag_Mandir%2C_Udaipur.jpg",
  "city palace": "https://upload.wikimedia.org/wikipedia/commons/thumb/6/69/Udaipur_City_Palace.jpg/960px-Udaipur_City_Palace.jpg",
  "ambrai": "https://upload.wikimedia.org/wikipedia/commons/thumb/4/4b/Ambrai_Ghat_Udaipur.jpg/960px-Ambrai_Ghat_Udaipur.jpg",
  "hathi pole": "https://upload.wikimedia.org/wikipedia/commons/thumb/2/25/Hathi_Pol%2C_Udaipur.jpg/960px-Hathi_Pol%2C_Udaipur.jpg",
  "bapu bazaar": "https://upload.wikimedia.org/wikipedia/commons/thumb/2/22/Bapu_Bazar%2C_Jaipur.jpg/960px-Bapu_Bazar%2C_Jaipur.jpg",
  "johari": "https://upload.wikimedia.org/wikipedia/commons/thumb/c/cd/Johari_Bazaar_Jaipur.jpg/960px-Johari_Bazaar_Jaipur.jpg",
  "amber": "https://upload.wikimedia.org/wikipedia/commons/thumb/f/f7/Jaipur_03-2016_02_Amber_Fort.jpg/960px-Jaipur_03-2016_02_Amber_Fort.jpg",
  "hawa mahal": "https://upload.wikimedia.org/wikipedia/commons/thumb/4/41/East_facade_Hawa_Mahal_Jaipur_from_ground_level_%28July_2022%29_-_img_01.jpg/960px-East_facade_Hawa_Mahal_Jaipur_from_ground_level_%28July_2022%29_-_img_01.jpg",
  "jal mahal": "https://upload.wikimedia.org/wikipedia/commons/thumb/5/52/Jal_Mahal_in_Man_Sagar_Lake.jpg/960px-Jal_Mahal_in_Man_Sagar_Lake.jpg",
  "mehrangarh": "https://upload.wikimedia.org/wikipedia/commons/thumb/9/99/Mehrangarh_Fort_sanhita.jpg/960px-Mehrangarh_Fort_sanhita.jpg",
  "jaisalmer": "https://upload.wikimedia.org/wikipedia/commons/thumb/4/47/Jaisalmer_forteresse.jpg/960px-Jaisalmer_forteresse.jpg",
  "taj mahal": "https://upload.wikimedia.org/wikipedia/commons/thumb/1/1d/Taj_Mahal_%28Edited%29.jpeg/960px-Taj_Mahal_%28Edited%29.jpeg",
  "agra": "https://upload.wikimedia.org/wikipedia/commons/thumb/1/1d/Taj_Mahal_%28Edited%29.jpeg/960px-Taj_Mahal_%28Edited%29.jpeg"
};`;

content = content.replace(/const FAMOUS_ATTRACTIONS_IMAGES: Record<string, string> = \{[\s\S]*?\};/m, newFamous);

const newActivityTheme = `const ACTIVITY_THEME_IMAGES = [
  { keywords: ["boat", "cruise", "lake", "river", "sailing", "kayak", "gondola", "canal", "water", "sea", "ferry"], url: "https://upload.wikimedia.org/wikipedia/commons/thumb/9/9f/Lake_Pichola_Udaipur_Rajasthan_India.jpg/960px-Lake_Pichola_Udaipur_Rajasthan_India.jpg" },
  { keywords: ["palace", "fort", "castle", "monument", "heritage", "haveli", "mahal", "jal", "hawa", "amber", "city palace"], url: "https://upload.wikimedia.org/wikipedia/commons/thumb/f/f7/Jaipur_03-2016_02_Amber_Fort.jpg/960px-Jaipur_03-2016_02_Amber_Fort.jpg" },
  { keywords: ["market", "bazaar", "bazar", "shopping", "shop", "mall", "textiles", "spices", "boutique", "street market"], url: "https://upload.wikimedia.org/wikipedia/commons/thumb/c/cd/Johari_Bazaar_Jaipur.jpg/960px-Johari_Bazaar_Jaipur.jpg" },
  { keywords: ["restaurant", "food", "dining", "lunch", "dinner", "cafe", "dhaba", "thali", "eats", "barbecue", "grill", "rooftop dining", "bistro", "breakfast"], url: "https://upload.wikimedia.org/wikipedia/commons/thumb/9/99/Indian_thali.jpg/960px-Indian_thali.jpg" },
  { keywords: ["sunset", "sunrise", "viewpoint", "view", "ghat", "dusk", "dawn", "horizon"], url: "https://upload.wikimedia.org/wikipedia/commons/thumb/4/4b/Ambrai_Ghat_Udaipur.jpg/960px-Ambrai_Ghat_Udaipur.jpg" },
  { keywords: ["temple", "mandir", "mosque", "church", "synagogue", "spiritual", "shrine", "spirtual", "worship"], url: "https://upload.wikimedia.org/wikipedia/commons/thumb/5/53/Brihadeeswarar_Temple_Thanjavur.jpg/960px-Brihadeeswarar_Temple_Thanjavur.jpg" },
  { keywords: ["museum", "exhibition", "art", "gallery", "culture", "historical", "archive"], url: "https://upload.wikimedia.org/wikipedia/commons/thumb/a/ae/Victoria_Memorial%2C_Kolkata.jpg/960px-Victoria_Memorial%2C_Kolkata.jpg" },
  { keywords: ["nature", "garden", "park", "forest", "safari", "wildlife", "tiger", "sanctuary", "zoo", "national park", "jungle"], url: "https://upload.wikimedia.org/wikipedia/commons/thumb/7/7f/Ranthambore_National_Park.JPG/960px-Ranthambore_National_Park.JPG" },
  { keywords: ["trek", "hike", "hiking", "adventure", "climbing", "mountaineering", "camping"], url: "https://upload.wikimedia.org/wikipedia/commons/thumb/b/b2/Pangong_Tso_Pangong_Lake_15.jpg/960px-Pangong_Tso_Pangong_Lake_15.jpg" },
  { keywords: ["bar", "club", "nightlife", "pub", "lounge", "dj", "party", "cocktail", "beer"], url: "https://upload.wikimedia.org/wikipedia/commons/thumb/f/fc/BeachFun.jpg/960px-BeachFun.jpg" }
];`;

content = content.replace(/const ACTIVITY_THEME_IMAGES = \[[\s\S]*?\];/m, newActivityTheme);

fs.writeFileSync('src/pages/Itineraries.tsx', content);
