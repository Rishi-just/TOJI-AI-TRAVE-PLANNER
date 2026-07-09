const fs = require('fs');
const path = require('path');

const replacements = {
  "https://images.unsplash.com/photo-1603262110263-fb0112e7cc33?auto=format&fit=crop&w=800&q=70": "https://upload.wikimedia.org/wikipedia/commons/thumb/1/15/Hawa_Mahal_1.jpg/800px-Hawa_Mahal_1.jpg",
  "https://images.unsplash.com/photo-1599661046289-e31897846e41?auto=format&fit=crop&w=800&q=70": "https://upload.wikimedia.org/wikipedia/commons/thumb/1/11/Jaisalmer_Fort_1_%282%29.jpg/800px-Jaisalmer_Fort_1_%282%29.jpg",
  "https://images.unsplash.com/photo-1564507592333-c60657eea523?auto=format&fit=crop&w=800&q=70": "https://upload.wikimedia.org/wikipedia/commons/thumb/c/c8/Taj_Mahal_in_March_2004.jpg/800px-Taj_Mahal_in_March_2004.jpg",
  "https://images.unsplash.com/photo-1593693397690-362cb9666fc2?auto=format&fit=crop&w=800&q=70": "https://upload.wikimedia.org/wikipedia/commons/thumb/6/64/Munnar_landscape.jpg/800px-Munnar_landscape.jpg",
  "https://images.unsplash.com/photo-1596176530529-78163a4f7af2?auto=format&fit=crop&w=800&q=70": "https://upload.wikimedia.org/wikipedia/commons/thumb/4/4e/Pangong_Lake_in_Ladakh.jpg/800px-Pangong_Lake_in_Ladakh.jpg",
  "https://images.unsplash.com/photo-1544735716-392fe2489ffa?auto=format&fit=crop&w=800&q=70": "https://upload.wikimedia.org/wikipedia/commons/thumb/5/52/Goa_beach.jpg/800px-Goa_beach.jpg",
  "https://images.unsplash.com/photo-1581888227599-779811939961?auto=format&fit=crop&w=800&q=70": "https://upload.wikimedia.org/wikipedia/commons/thumb/b/b3/Bengal_tiger_%28Panthera_tigris_tigris%29_female_3_crop.jpg/800px-Bengal_tiger_%28Panthera_tigris_tigris%29_female_3_crop.jpg",
  "https://images.unsplash.com/photo-1587474260584-136574528ed5?auto=format&fit=crop&w=800&q=70": "https://upload.wikimedia.org/wikipedia/commons/thumb/0/09/India_Gate_in_New_Delhi_03-2016.jpg/800px-India_Gate_in_New_Delhi_03-2016.jpg",
  "https://images.unsplash.com/photo-1566552881560-0be862a7c445?auto=format&fit=crop&w=800&q=70": "https://upload.wikimedia.org/wikipedia/commons/thumb/8/8e/Gateway_of_India_%28Mumbai%29.jpg/800px-Gateway_of_India_%28Mumbai%29.jpg",
  "https://images.unsplash.com/photo-1572445271230-a78b5944a659?auto=format&fit=crop&w=800&q=70": "https://upload.wikimedia.org/wikipedia/commons/thumb/f/f7/Charminar_Hyderabad_1.jpg/800px-Charminar_Hyderabad_1.jpg",
  "https://images.unsplash.com/photo-1582510003544-4d00b7f74220?auto=format&fit=crop&w=800&q=70": "https://upload.wikimedia.org/wikipedia/commons/thumb/c/cc/Kapaleeshwarar_Temple_Chennai_India.jpg/800px-Kapaleeshwarar_Temple_Chennai_India.jpg",
  "https://images.unsplash.com/photo-1524492412937-b28074a5d7da?auto=format&fit=crop&w=800&q=70": "https://upload.wikimedia.org/wikipedia/commons/thumb/8/8d/Seven_Wonders_Park_Kota.jpg/800px-Seven_Wonders_Park_Kota.jpg",
  "https://images.unsplash.com/photo-1615836245337-f5b9b2303f10?auto=format&fit=crop&w=800&q=70": "https://upload.wikimedia.org/wikipedia/commons/thumb/1/1b/Jag_Mandir_Palace.jpg/800px-Jag_Mandir_Palace.jpg",
  "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=800&q=70": "https://upload.wikimedia.org/wikipedia/commons/thumb/7/7b/Ambrai_Ghat_Udaipur.jpg/800px-Ambrai_Ghat_Udaipur.jpg",
  "https://images.unsplash.com/photo-1504609773096-104ff2c73ba4?auto=format&fit=crop&w=800&q=70": "https://upload.wikimedia.org/wikipedia/commons/thumb/6/69/Bapu_Bazar_Jaipur.jpg/800px-Bapu_Bazar_Jaipur.jpg",
  "https://images.unsplash.com/photo-1543731068-7e0f5beff43a?auto=format&fit=crop&w=800&q=70": "https://upload.wikimedia.org/wikipedia/commons/thumb/2/22/Lake_Pichola_Udaipur.jpg/800px-Lake_Pichola_Udaipur.jpg",
  "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=800&q=70": "https://upload.wikimedia.org/wikipedia/commons/thumb/a/ad/Thali_from_India.jpg/800px-Thali_from_India.jpg",
  "https://images.unsplash.com/photo-1544816155-12df9643f363?auto=format&fit=crop&w=800&q=70": "https://upload.wikimedia.org/wikipedia/commons/thumb/d/d4/Victoria_Memorial_Illuminated_at_Night.jpg/800px-Victoria_Memorial_Illuminated_at_Night.jpg",
  "https://images.unsplash.com/photo-1441974231531-c6227db76b6e?auto=format&fit=crop&w=800&q=70": "https://upload.wikimedia.org/wikipedia/commons/thumb/b/b3/Bengal_tiger_%28Panthera_tigris_tigris%29_female_3_crop.jpg/800px-Bengal_tiger_%28Panthera_tigris_tigris%29_female_3_crop.jpg",
  "https://images.unsplash.com/photo-1501555088652-021faa106b9b?auto=format&fit=crop&w=800&q=70": "https://upload.wikimedia.org/wikipedia/commons/thumb/4/4e/Pangong_Lake_in_Ladakh.jpg/800px-Pangong_Lake_in_Ladakh.jpg",
  "https://images.unsplash.com/photo-1555041469-a586c61ea9bc?auto=format&fit=crop&w=800&q=70": "https://upload.wikimedia.org/wikipedia/commons/thumb/5/52/Goa_beach.jpg/800px-Goa_beach.jpg",
  "https://images.unsplash.com/photo-1469854523086-cc02fe5d8800?auto=format&fit=crop&w=800&q=70": "https://upload.wikimedia.org/wikipedia/commons/thumb/d/dd/Udaipur_City_Palace_Lake_Pichola_Rajasthan_India.jpg/800px-Udaipur_City_Palace_Lake_Pichola_Rajasthan_India.jpg",
  "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?q=80&w=400&auto=format&fit=crop": "https://upload.wikimedia.org/wikipedia/commons/thumb/4/4e/Pangong_Lake_in_Ladakh.jpg/800px-Pangong_Lake_in_Ladakh.jpg",
  "https://images.unsplash.com/photo-1571896349842-33c89424de2d?q=80&w=400&auto=format&fit=crop": "https://upload.wikimedia.org/wikipedia/commons/thumb/1/1b/Jag_Mandir_Palace.jpg/800px-Jag_Mandir_Palace.jpg",
  "https://images.unsplash.com/photo-1527631746610-bca00a040d60?q=80&w=400&auto=format&fit=crop": "https://upload.wikimedia.org/wikipedia/commons/thumb/3/36/Ajmer_Sharif_Dargah.jpg/800px-Ajmer_Sharif_Dargah.jpg",
  "https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?q=80&w=400&auto=format&fit=crop": "https://upload.wikimedia.org/wikipedia/commons/thumb/8/87/Pushkar_lake_and_ghats.jpg/800px-Pushkar_lake_and_ghats.jpg",
  "https://images.unsplash.com/photo-1511895426328-dc8714191300?q=80&w=400&auto=format&fit=crop": "https://upload.wikimedia.org/wikipedia/commons/thumb/8/8d/Seven_Wonders_Park_Kota.jpg/800px-Seven_Wonders_Park_Kota.jpg",
  "https://images.unsplash.com/photo-1501555088652-021faa106b9b?q=80&w=400&auto=format&fit=crop": "https://upload.wikimedia.org/wikipedia/commons/thumb/4/4e/Pangong_Lake_in_Ladakh.jpg/800px-Pangong_Lake_in_Ladakh.jpg",
  "https://images.unsplash.com/photo-1566073771259-6a8506099945?q=80&w=400&auto=format&fit=crop": "https://upload.wikimedia.org/wikipedia/commons/thumb/d/dd/Udaipur_City_Palace_Lake_Pichola_Rajasthan_India.jpg/800px-Udaipur_City_Palace_Lake_Pichola_Rajasthan_India.jpg",
  "https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?q=80&w=400&auto=format&fit=crop": "https://upload.wikimedia.org/wikipedia/commons/thumb/6/6f/Evening_view%2C_City_Palace%2C_Udaipur.jpg/960px-Evening_view%2C_City_Palace%2C_Udaipur.jpg",
  "https://images.unsplash.com/photo-1555854877-bab0e564b8d5?q=80&w=400&auto=format&fit=crop": "https://upload.wikimedia.org/wikipedia/commons/thumb/1/1a/Varanasi_Ghat_01.jpg/800px-Varanasi_Ghat_01.jpg",
  "https://images.unsplash.com/photo-1596394516093-501ba68a0ba6?q=80&w=400&auto=format&fit=crop": "https://upload.wikimedia.org/wikipedia/commons/thumb/6/69/Bapu_Bazar_Jaipur.jpg/800px-Bapu_Bazar_Jaipur.jpg",
  "https://images.unsplash.com/photo-1582719508461-905c673771fd?q=80&w=400&auto=format&fit=crop": "https://upload.wikimedia.org/wikipedia/commons/thumb/1/1b/Jag_Mandir_Palace.jpg/800px-Jag_Mandir_Palace.jpg",
  "https://images.unsplash.com/photo-1484154218962-a197022b5858?q=80&w=400&auto=format&fit=crop": "https://upload.wikimedia.org/wikipedia/commons/thumb/8/8e/Gateway_of_India_%28Mumbai%29.jpg/800px-Gateway_of_India_%28Mumbai%29.jpg",
  "https://images.unsplash.com/photo-1554147090-e1221a04a025?auto=format&fit=crop&w=800&q=70": "https://upload.wikimedia.org/wikipedia/commons/thumb/2/22/Lake_Pichola_Udaipur.jpg/800px-Lake_Pichola_Udaipur.jpg",
  // The ones generated by my previous sed commands that might have 404'd:
  "https://images.unsplash.com/photo-1502672260266-1c1de2d9d000?q=80&w=400&auto=format&fit=crop": "https://upload.wikimedia.org/wikipedia/commons/thumb/2/22/Lake_Pichola_Udaipur.jpg/800px-Lake_Pichola_Udaipur.jpg",
  "https://images.unsplash.com/photo-1506461883276-594a12b11cc3?auto=format&fit=crop&w=800&q=70": "https://upload.wikimedia.org/wikipedia/commons/thumb/b/b3/Vidhana_Soudha_illuminated.jpg/800px-Vidhana_Soudha_illuminated.jpg",
  "https://images.unsplash.com/photo-1558431382-27e393116d21?auto=format&fit=crop&w=800&q=70": "https://upload.wikimedia.org/wikipedia/commons/thumb/d/d4/Victoria_Memorial_Illuminated_at_Night.jpg/800px-Victoria_Memorial_Illuminated_at_Night.jpg",
  "https://images.unsplash.com/photo-1590050752117-238cb0612b1b?auto=format&fit=crop&w=800&q=70": "https://upload.wikimedia.org/wikipedia/commons/thumb/8/87/Pushkar_lake_and_ghats.jpg/800px-Pushkar_lake_and_ghats.jpg",
  "https://images.unsplash.com/photo-1608958416715-db14e7a8fb73?auto=format&fit=crop&w=800&q=70": "https://upload.wikimedia.org/wikipedia/commons/thumb/1/14/Brihadeeswarar_Temple_at_Thanjavur.jpg/800px-Brihadeeswarar_Temple_at_Thanjavur.jpg",
  "https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?q=80&w=400&auto=format&fit=crop": "https://upload.wikimedia.org/wikipedia/commons/thumb/1/15/Hawa_Mahal_1.jpg/800px-Hawa_Mahal_1.jpg"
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

for (const file of files) {
  let content = fs.readFileSync(file, 'utf8');
  let changed = false;
  for (const [key, value] of Object.entries(replacements)) {
    if (content.includes(key)) {
      content = content.split(key).join(value);
      changed = true;
    }
  }
  
  // As a fallback, catch any remaining unsplash photos and replace them with Wikipedia's Hawa Mahal or similar generic
  // Just in case I missed some
  if (content.match(/https:\/\/images\.unsplash\.com\/photo-[a-zA-Z0-9\-]+\?[a-zA-Z0-9=&]+/g)) {
      content = content.replace(/https:\/\/images\.unsplash\.com\/photo-[a-zA-Z0-9\-]+\?[a-zA-Z0-9=&]+/g, "https://upload.wikimedia.org/wikipedia/commons/thumb/1/15/Hawa_Mahal_1.jpg/800px-Hawa_Mahal_1.jpg");
      changed = true;
  }
  if (content.match(/https:\/\/images\.unsplash\.com\/photo-[a-zA-Z0-9\-]+/g)) {
      content = content.replace(/https:\/\/images\.unsplash\.com\/photo-[a-zA-Z0-9\-]+/g, "https://upload.wikimedia.org/wikipedia/commons/thumb/1/15/Hawa_Mahal_1.jpg/800px-Hawa_Mahal_1.jpg");
      changed = true;
  }

  if (changed) {
    fs.writeFileSync(file, content);
  }
}
