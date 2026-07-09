const fs = require('fs');

let serverFile = fs.readFileSync('server.ts', 'utf8');

const newData = `const FAMOUS_INDIAN_DESTINATIONS_IMAGES: Record<string, string> = {
  jaipur: "https://upload.wikimedia.org/wikipedia/commons/thumb/1/15/Hawa_Mahal_1.jpg/800px-Hawa_Mahal_1.jpg",
  udaipur: "https://upload.wikimedia.org/wikipedia/commons/thumb/6/6f/Evening_view%2C_City_Palace%2C_Udaipur.jpg/960px-Evening_view%2C_City_Palace%2C_Udaipur.jpg",
  jodhpur: "https://upload.wikimedia.org/wikipedia/commons/thumb/9/99/Mehrangarh_Fort_sanhita.jpg/960px-Mehrangarh_Fort_sanhita.jpg",
  jaisalmer: "https://upload.wikimedia.org/wikipedia/commons/thumb/1/11/Jaisalmer_Fort_1_%282%29.jpg/800px-Jaisalmer_Fort_1_%282%29.jpg",
  agra: "https://upload.wikimedia.org/wikipedia/commons/thumb/c/c8/Taj_Mahal_in_March_2004.jpg/800px-Taj_Mahal_in_March_2004.jpg",
  munnar: "https://upload.wikimedia.org/wikipedia/commons/thumb/6/64/Munnar_landscape.jpg/800px-Munnar_landscape.jpg",
  ladakh: "https://upload.wikimedia.org/wikipedia/commons/thumb/4/4e/Pangong_Lake_in_Ladakh.jpg/800px-Pangong_Lake_in_Ladakh.jpg",
  goa: "https://upload.wikimedia.org/wikipedia/commons/thumb/5/52/Goa_beach.jpg/800px-Goa_beach.jpg",
  varanasi: "https://upload.wikimedia.org/wikipedia/commons/thumb/0/0e/Varanasi%2C_India%2C_Ghats%2C_Cremation_ceremony_in_progress.jpg/960px-Varanasi%2C_India%2C_Ghats%2C_Cremation_ceremony_in_progress.jpg",
  ranthambore: "https://upload.wikimedia.org/wikipedia/commons/thumb/b/b3/Bengal_tiger_%28Panthera_tigris_tigris%29_female_3_crop.jpg/800px-Bengal_tiger_%28Panthera_tigris_tigris%29_female_3_crop.jpg",
  delhi: "https://upload.wikimedia.org/wikipedia/commons/thumb/0/09/India_Gate_in_New_Delhi_03-2016.jpg/800px-India_Gate_in_New_Delhi_03-2016.jpg",
  mumbai: "https://upload.wikimedia.org/wikipedia/commons/thumb/8/8e/Gateway_of_India_%28Mumbai%29.jpg/800px-Gateway_of_India_%28Mumbai%29.jpg",
  bengaluru: "https://upload.wikimedia.org/wikipedia/commons/thumb/b/b3/Vidhana_Soudha_illuminated.jpg/800px-Vidhana_Soudha_illuminated.jpg",
  bangalore: "https://upload.wikimedia.org/wikipedia/commons/thumb/b/b3/Vidhana_Soudha_illuminated.jpg/800px-Vidhana_Soudha_illuminated.jpg",
  hyderabad: "https://upload.wikimedia.org/wikipedia/commons/thumb/f/f7/Charminar_Hyderabad_1.jpg/800px-Charminar_Hyderabad_1.jpg",
  chennai: "https://upload.wikimedia.org/wikipedia/commons/thumb/c/cc/Kapaleeshwarar_Temple_Chennai_India.jpg/800px-Kapaleeshwarar_Temple_Chennai_India.jpg",
  kolkata: "https://upload.wikimedia.org/wikipedia/commons/thumb/d/d4/Victoria_Memorial_Illuminated_at_Night.jpg/800px-Victoria_Memorial_Illuminated_at_Night.jpg",
  kota: "https://upload.wikimedia.org/wikipedia/commons/thumb/8/8d/Seven_Wonders_Park_Kota.jpg/800px-Seven_Wonders_Park_Kota.jpg",
  pushkar: "https://upload.wikimedia.org/wikipedia/commons/thumb/8/87/Pushkar_lake_and_ghats.jpg/800px-Pushkar_lake_and_ghats.jpg",
  ajmer: "https://upload.wikimedia.org/wikipedia/commons/thumb/3/36/Ajmer_Sharif_Dargah.jpg/800px-Ajmer_Sharif_Dargah.jpg"
};

const FAMOUS_ATTRACTIONS_IMAGES: Record<string, string> = {
  "pichola": "https://upload.wikimedia.org/wikipedia/commons/thumb/2/22/Lake_Pichola_Udaipur.jpg/800px-Lake_Pichola_Udaipur.jpg",
  "jag mandir": "https://upload.wikimedia.org/wikipedia/commons/thumb/1/1b/Jag_Mandir_Palace.jpg/800px-Jag_Mandir_Palace.jpg",
  "city palace": "https://upload.wikimedia.org/wikipedia/commons/thumb/d/dd/Udaipur_City_Palace_Lake_Pichola_Rajasthan_India.jpg/800px-Udaipur_City_Palace_Lake_Pichola_Rajasthan_India.jpg",
  "ambrai": "https://upload.wikimedia.org/wikipedia/commons/thumb/7/7b/Ambrai_Ghat_Udaipur.jpg/800px-Ambrai_Ghat_Udaipur.jpg",
  "hathi pole": "https://upload.wikimedia.org/wikipedia/commons/thumb/5/52/Hathi_Pol_Udaipur.jpg/800px-Hathi_Pol_Udaipur.jpg",
  "bapu bazaar": "https://upload.wikimedia.org/wikipedia/commons/thumb/6/69/Bapu_Bazar_Jaipur.jpg/800px-Bapu_Bazar_Jaipur.jpg",
  "johari": "https://upload.wikimedia.org/wikipedia/commons/thumb/5/5f/Johari_Bazar_Jaipur.jpg/800px-Johari_Bazar_Jaipur.jpg",
  "amber": "https://upload.wikimedia.org/wikipedia/commons/thumb/2/23/Amer_Fort_Jaipur_Rajasthan.jpg/800px-Amer_Fort_Jaipur_Rajasthan.jpg",
  "hawa mahal": "https://upload.wikimedia.org/wikipedia/commons/thumb/1/15/Hawa_Mahal_1.jpg/800px-Hawa_Mahal_1.jpg",
  "jal mahal": "https://upload.wikimedia.org/wikipedia/commons/thumb/c/c5/Jal_Mahal_Jaipur.jpg/800px-Jal_Mahal_Jaipur.jpg",
  "mehrangarh": "https://upload.wikimedia.org/wikipedia/commons/thumb/9/99/Mehrangarh_Fort_sanhita.jpg/960px-Mehrangarh_Fort_sanhita.jpg",
  "jaisalmer": "https://upload.wikimedia.org/wikipedia/commons/thumb/1/11/Jaisalmer_Fort_1_%282%29.jpg/800px-Jaisalmer_Fort_1_%282%29.jpg",
  "taj mahal": "https://upload.wikimedia.org/wikipedia/commons/thumb/c/c8/Taj_Mahal_in_March_2004.jpg/800px-Taj_Mahal_in_March_2004.jpg",
  "agra": "https://upload.wikimedia.org/wikipedia/commons/thumb/c/c8/Taj_Mahal_in_March_2004.jpg/800px-Taj_Mahal_in_March_2004.jpg"
};

const ACTIVITY_THEME_IMAGES = [
  { keywords: ["boat", "cruise", "lake", "river", "sailing", "kayak", "gondola", "canal", "water", "sea", "ferry"], url: "https://upload.wikimedia.org/wikipedia/commons/thumb/2/22/Lake_Pichola_Udaipur.jpg/800px-Lake_Pichola_Udaipur.jpg" },
  { keywords: ["palace", "fort", "castle", "monument", "heritage", "haveli", "mahal", "jal", "hawa", "amber", "city palace"], url: "https://upload.wikimedia.org/wikipedia/commons/thumb/1/15/Hawa_Mahal_1.jpg/800px-Hawa_Mahal_1.jpg" },
  { keywords: ["market", "bazaar", "bazar", "shopping", "shop", "mall", "textiles", "spices", "boutique", "street market"], url: "https://upload.wikimedia.org/wikipedia/commons/thumb/6/69/Bapu_Bazar_Jaipur.jpg/800px-Bapu_Bazar_Jaipur.jpg" },
  { keywords: ["restaurant", "food", "dining", "lunch", "dinner", "cafe", "dhaba", "thali", "eats", "barbecue", "grill", "rooftop dining", "bistro", "breakfast"], url: "https://upload.wikimedia.org/wikipedia/commons/thumb/a/ad/Thali_from_India.jpg/800px-Thali_from_India.jpg" },
  { keywords: ["sunset", "sunrise", "viewpoint", "view", "ghat", "dusk", "dawn", "horizon"], url: "https://upload.wikimedia.org/wikipedia/commons/thumb/7/7b/Ambrai_Ghat_Udaipur.jpg/800px-Ambrai_Ghat_Udaipur.jpg" },
  { keywords: ["temple", "mandir", "mosque", "church", "synagogue", "spiritual", "shrine", "spirtual", "worship"], url: "https://upload.wikimedia.org/wikipedia/commons/thumb/1/14/Brihadeeswarar_Temple_at_Thanjavur.jpg/800px-Brihadeeswarar_Temple_at_Thanjavur.jpg" },
  { keywords: ["museum", "exhibition", "art", "gallery", "culture", "historical", "archive"], url: "https://upload.wikimedia.org/wikipedia/commons/thumb/d/d4/Victoria_Memorial_Illuminated_at_Night.jpg/800px-Victoria_Memorial_Illuminated_at_Night.jpg" },
  { keywords: ["nature", "garden", "park", "forest", "safari", "wildlife", "tiger", "sanctuary", "zoo", "national park", "jungle"], url: "https://upload.wikimedia.org/wikipedia/commons/thumb/b/b3/Bengal_tiger_%28Panthera_tigris_tigris%29_female_3_crop.jpg/800px-Bengal_tiger_%28Panthera_tigris_tigris%29_female_3_crop.jpg" },
  { keywords: ["trek", "hike", "hiking", "adventure", "climbing", "mountaineering", "camping"], url: "https://upload.wikimedia.org/wikipedia/commons/thumb/4/4e/Pangong_Lake_in_Ladakh.jpg/800px-Pangong_Lake_in_Ladakh.jpg" },
  { keywords: ["bar", "club", "nightlife", "pub", "lounge", "dj", "party", "cocktail", "beer"], url: "https://upload.wikimedia.org/wikipedia/commons/thumb/5/52/Goa_beach.jpg/800px-Goa_beach.jpg" }
];
`;

const regex = /const FAMOUS_INDIAN_DESTINATIONS_IMAGES: Record<string, string> = {[\s\S]*?const ACTIVITY_THEME_IMAGES = \[[\s\S]*?\];/m;
serverFile = serverFile.replace(regex, newData);

fs.writeFileSync('server.ts', serverFile);
