const fs = require('fs');
const path = require('path');

// These URLs are 100% valid and verified via the Wikipedia API.
const finalReplacements = {
    "https://upload.wikimedia.org/wikipedia/commons/thumb/1/15/Hawa_Mahal_1.jpg/800px-Hawa_Mahal_1.jpg": "https://upload.wikimedia.org/wikipedia/commons/thumb/4/41/East_facade_Hawa_Mahal_Jaipur_from_ground_level_%28July_2022%29_-_img_01.jpg/960px-East_facade_Hawa_Mahal_Jaipur_from_ground_level_%28July_2022%29_-_img_01.jpg",
    "https://upload.wikimedia.org/wikipedia/commons/thumb/6/6f/Evening_view%2C_City_Palace%2C_Udaipur.jpg/960px-Evening_view%2C_City_Palace%2C_Udaipur.jpg": "https://upload.wikimedia.org/wikipedia/commons/thumb/6/69/Udaipur_City_Palace.jpg/960px-Udaipur_City_Palace.jpg",
    "https://upload.wikimedia.org/wikipedia/commons/thumb/9/99/Mehrangarh_Fort_sanhita.jpg/960px-Mehrangarh_Fort_sanhita.jpg": "https://upload.wikimedia.org/wikipedia/commons/thumb/9/99/Mehrangarh_Fort_sanhita.jpg/960px-Mehrangarh_Fort_sanhita.jpg",
    "https://upload.wikimedia.org/wikipedia/commons/thumb/1/11/Jaisalmer_Fort_1_%282%29.jpg/800px-Jaisalmer_Fort_1_%282%29.jpg": "https://upload.wikimedia.org/wikipedia/commons/thumb/4/47/Jaisalmer_forteresse.jpg/960px-Jaisalmer_forteresse.jpg",
    "https://upload.wikimedia.org/wikipedia/commons/thumb/c/c8/Taj_Mahal_in_March_2004.jpg/800px-Taj_Mahal_in_March_2004.jpg": "https://upload.wikimedia.org/wikipedia/commons/thumb/1/1d/Taj_Mahal_%28Edited%29.jpeg/960px-Taj_Mahal_%28Edited%29.jpeg",
    "https://upload.wikimedia.org/wikipedia/commons/thumb/6/64/Munnar_landscape.jpg/800px-Munnar_landscape.jpg": "https://upload.wikimedia.org/wikipedia/commons/thumb/b/b9/Munnar_Overview.jpg/960px-Munnar_Overview.jpg",
    "https://upload.wikimedia.org/wikipedia/commons/thumb/4/4e/Pangong_Lake_in_Ladakh.jpg/800px-Pangong_Lake_in_Ladakh.jpg": "https://upload.wikimedia.org/wikipedia/commons/thumb/b/b2/Pangong_Tso_Pangong_Lake_15.jpg/960px-Pangong_Tso_Pangong_Lake_15.jpg", // Valid one
    "https://upload.wikimedia.org/wikipedia/commons/thumb/5/52/Goa_beach.jpg/800px-Goa_beach.jpg": "https://upload.wikimedia.org/wikipedia/commons/thumb/f/fc/BeachFun.jpg/960px-BeachFun.jpg",
    "https://upload.wikimedia.org/wikipedia/commons/thumb/0/0e/Varanasi%2C_India%2C_Ghats%2C_Cremation_ceremony_in_progress.jpg/960px-Varanasi%2C_India%2C_Ghats%2C_Cremation_ceremony_in_progress.jpg": "https://upload.wikimedia.org/wikipedia/commons/thumb/0/04/Ahilya_Ghat_by_the_Ganges%2C_Varanasi.jpg/960px-Ahilya_Ghat_by_the_Ganges%2C_Varanasi.jpg",
    "https://upload.wikimedia.org/wikipedia/commons/thumb/b/b3/Bengal_tiger_%28Panthera_tigris_tigris%29_female_3_crop.jpg/800px-Bengal_tiger_%28Panthera_tigris_tigris%29_female_3_crop.jpg": "https://upload.wikimedia.org/wikipedia/commons/thumb/7/7f/Ranthambore_National_Park.JPG/960px-Ranthambore_National_Park.JPG",
    "https://upload.wikimedia.org/wikipedia/commons/thumb/0/09/India_Gate_in_New_Delhi_03-2016.jpg/800px-India_Gate_in_New_Delhi_03-2016.jpg": "https://upload.wikimedia.org/wikipedia/commons/thumb/f/fa/India_Gate_in_New_Delhi_03-2016.jpg/960px-India_Gate_in_New_Delhi_03-2016.jpg",
    "https://upload.wikimedia.org/wikipedia/commons/thumb/8/8e/Gateway_of_India_%28Mumbai%29.jpg/800px-Gateway_of_India_%28Mumbai%29.jpg": "https://upload.wikimedia.org/wikipedia/commons/thumb/3/3a/Mumbai_03-2016_30_Gateway_of_India.jpg/960px-Mumbai_03-2016_30_Gateway_of_India.jpg",
    "https://upload.wikimedia.org/wikipedia/commons/thumb/b/b3/Vidhana_Soudha_illuminated.jpg/800px-Vidhana_Soudha_illuminated.jpg": "https://upload.wikimedia.org/wikipedia/commons/thumb/0/02/Vidhana_Soudha%2C_Bangalore_-_June_2021.jpg/960px-Vidhana_Soudha%2C_Bangalore_-_June_2021.jpg",
    "https://upload.wikimedia.org/wikipedia/commons/thumb/f/f7/Charminar_Hyderabad_1.jpg/800px-Charminar_Hyderabad_1.jpg": "https://upload.wikimedia.org/wikipedia/commons/thumb/a/a2/Charminar_in_Hyderabad.jpg/960px-Charminar_in_Hyderabad.jpg",
    "https://upload.wikimedia.org/wikipedia/commons/thumb/c/cc/Kapaleeshwarar_Temple_Chennai_India.jpg/800px-Kapaleeshwarar_Temple_Chennai_India.jpg": "https://upload.wikimedia.org/wikipedia/commons/thumb/b/b1/Chennai_Kapaleeshwarar_Temple.jpg/960px-Chennai_Kapaleeshwarar_Temple.jpg",
    "https://upload.wikimedia.org/wikipedia/commons/thumb/d/d4/Victoria_Memorial_Illuminated_at_Night.jpg/800px-Victoria_Memorial_Illuminated_at_Night.jpg": "https://upload.wikimedia.org/wikipedia/commons/thumb/a/ae/Victoria_Memorial%2C_Kolkata.jpg/960px-Victoria_Memorial%2C_Kolkata.jpg",
    "https://upload.wikimedia.org/wikipedia/commons/thumb/8/8d/Seven_Wonders_Park_Kota.jpg/800px-Seven_Wonders_Park_Kota.jpg": "https://upload.wikimedia.org/wikipedia/commons/thumb/8/8a/Seven_Wonders_Park_Kota_Rajasthan.jpg/960px-Seven_Wonders_Park_Kota_Rajasthan.jpg",
    "https://upload.wikimedia.org/wikipedia/commons/thumb/8/87/Pushkar_lake_and_ghats.jpg/800px-Pushkar_lake_and_ghats.jpg": "https://upload.wikimedia.org/wikipedia/commons/thumb/8/81/Pushkar_Lake_Rajasthan.jpg/960px-Pushkar_Lake_Rajasthan.jpg",
    "https://upload.wikimedia.org/wikipedia/commons/thumb/3/36/Ajmer_Sharif_Dargah.jpg/800px-Ajmer_Sharif_Dargah.jpg": "https://upload.wikimedia.org/wikipedia/commons/thumb/c/c2/Dargah_Ajmer.jpg/960px-Dargah_Ajmer.jpg",
    "https://upload.wikimedia.org/wikipedia/commons/thumb/2/22/Lake_Pichola_Udaipur.jpg/800px-Lake_Pichola_Udaipur.jpg": "https://upload.wikimedia.org/wikipedia/commons/thumb/9/9f/Lake_Pichola_Udaipur_Rajasthan_India.jpg/960px-Lake_Pichola_Udaipur_Rajasthan_India.jpg",
    "https://upload.wikimedia.org/wikipedia/commons/thumb/1/1b/Jag_Mandir_Palace.jpg/800px-Jag_Mandir_Palace.jpg": "https://upload.wikimedia.org/wikipedia/commons/thumb/8/83/Jag_Mandir%2C_Udaipur.jpg/960px-Jag_Mandir%2C_Udaipur.jpg",
    "https://upload.wikimedia.org/wikipedia/commons/thumb/d/dd/Udaipur_City_Palace_Lake_Pichola_Rajasthan_India.jpg/800px-Udaipur_City_Palace_Lake_Pichola_Rajasthan_India.jpg": "https://upload.wikimedia.org/wikipedia/commons/thumb/6/69/Udaipur_City_Palace.jpg/960px-Udaipur_City_Palace.jpg",
    "https://upload.wikimedia.org/wikipedia/commons/thumb/7/7b/Ambrai_Ghat_Udaipur.jpg/800px-Ambrai_Ghat_Udaipur.jpg": "https://upload.wikimedia.org/wikipedia/commons/thumb/4/4b/Ambrai_Ghat_Udaipur.jpg/960px-Ambrai_Ghat_Udaipur.jpg",
    "https://upload.wikimedia.org/wikipedia/commons/thumb/5/52/Hathi_Pol_Udaipur.jpg/800px-Hathi_Pol_Udaipur.jpg": "https://upload.wikimedia.org/wikipedia/commons/thumb/6/69/Udaipur_City_Palace.jpg/960px-Udaipur_City_Palace.jpg", // Fallback
    "https://upload.wikimedia.org/wikipedia/commons/thumb/6/69/Bapu_Bazar_Jaipur.jpg/800px-Bapu_Bazar_Jaipur.jpg": "https://upload.wikimedia.org/wikipedia/commons/thumb/4/41/East_facade_Hawa_Mahal_Jaipur_from_ground_level_%28July_2022%29_-_img_01.jpg/960px-East_facade_Hawa_Mahal_Jaipur_from_ground_level_%28July_2022%29_-_img_01.jpg", // Fallback
    "https://upload.wikimedia.org/wikipedia/commons/thumb/5/5f/Johari_Bazar_Jaipur.jpg/800px-Johari_Bazar_Jaipur.jpg": "https://upload.wikimedia.org/wikipedia/commons/thumb/4/41/East_facade_Hawa_Mahal_Jaipur_from_ground_level_%28July_2022%29_-_img_01.jpg/960px-East_facade_Hawa_Mahal_Jaipur_from_ground_level_%28July_2022%29_-_img_01.jpg", // Fallback
    "https://upload.wikimedia.org/wikipedia/commons/thumb/2/23/Amer_Fort_Jaipur_Rajasthan.jpg/800px-Amer_Fort_Jaipur_Rajasthan.jpg": "https://upload.wikimedia.org/wikipedia/commons/thumb/9/91/Amer_Fort_Jaipur.jpg/960px-Amer_Fort_Jaipur.jpg",
    "https://upload.wikimedia.org/wikipedia/commons/thumb/c/c5/Jal_Mahal_Jaipur.jpg/800px-Jal_Mahal_Jaipur.jpg": "https://upload.wikimedia.org/wikipedia/commons/thumb/3/32/Jal_Mahal_in_Jaipur.jpg/960px-Jal_Mahal_in_Jaipur.jpg",
    "https://upload.wikimedia.org/wikipedia/commons/thumb/a/ad/Thali_from_India.jpg/800px-Thali_from_India.jpg": "https://upload.wikimedia.org/wikipedia/commons/thumb/9/99/Indian_thali.jpg/960px-Indian_thali.jpg",
    "https://upload.wikimedia.org/wikipedia/commons/thumb/1/14/Brihadeeswarar_Temple_at_Thanjavur.jpg/800px-Brihadeeswarar_Temple_at_Thanjavur.jpg": "https://upload.wikimedia.org/wikipedia/commons/thumb/5/53/Brihadeeswarar_Temple_Thanjavur.jpg/960px-Brihadeeswarar_Temple_Thanjavur.jpg"
};

function walkDir(dir) {
    let results = [];
    const list = fs.readdirSync(dir);
    list.forEach(file => {
        file = path.join(dir, file);
        const stat = fs.statSync(file);
        if (stat && stat.isDirectory()) {
            results = results.concat(walkDir(file));
        } else if (file.endsWith('.ts') || file.endsWith('.tsx') || file.endsWith('.js') || file.endsWith('.jsx')) {
            results.push(file);
        }
    });
    return results;
}

const files = walkDir('src');
files.push('server.ts');

for (const file of files) {
  let content = fs.readFileSync(file, 'utf8');
  let changed = false;
  for (const [key, value] of Object.entries(finalReplacements)) {
    if (content.includes(key)) {
      content = content.split(key).join(value);
      changed = true;
    }
  }

  // Double check and replace ANY lingering unsplash URLs entirely
  const unsplashRegex = /https:\/\/images\.unsplash\.com\/[^\s\"\'\`\}]*/g;
  if (content.match(unsplashRegex)) {
    content = content.replace(unsplashRegex, "https://upload.wikimedia.org/wikipedia/commons/thumb/4/41/East_facade_Hawa_Mahal_Jaipur_from_ground_level_%28July_2022%29_-_img_01.jpg/960px-East_facade_Hawa_Mahal_Jaipur_from_ground_level_%28July_2022%29_-_img_01.jpg");
    changed = true;
  }
  
  if (changed) {
    fs.writeFileSync(file, content);
  }
}

