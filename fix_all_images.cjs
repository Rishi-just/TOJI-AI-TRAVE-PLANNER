const fs = require('fs');

const destinationImages = {
  bengaluru: "https://upload.wikimedia.org/wikipedia/commons/thumb/b/b3/Vidhana_Soudha_illuminated.jpg/800px-Vidhana_Soudha_illuminated.jpg",
  bangalore: "https://upload.wikimedia.org/wikipedia/commons/thumb/b/b3/Vidhana_Soudha_illuminated.jpg/800px-Vidhana_Soudha_illuminated.jpg",
  jaipur: "https://upload.wikimedia.org/wikipedia/commons/thumb/1/15/Hawa_Mahal_1.jpg/800px-Hawa_Mahal_1.jpg",
  jaisalmer: "https://upload.wikimedia.org/wikipedia/commons/thumb/1/11/Jaisalmer_Fort_1_%282%29.jpg/800px-Jaisalmer_Fort_1_%282%29.jpg",
  agra: "https://upload.wikimedia.org/wikipedia/commons/thumb/c/c8/Taj_Mahal_in_March_2004.jpg/800px-Taj_Mahal_in_March_2004.jpg",
  munnar: "https://upload.wikimedia.org/wikipedia/commons/thumb/6/64/Munnar_landscape.jpg/800px-Munnar_landscape.jpg",
  ladakh: "https://upload.wikimedia.org/wikipedia/commons/thumb/4/4e/Pangong_Lake_in_Ladakh.jpg/800px-Pangong_Lake_in_Ladakh.jpg",
  goa: "https://upload.wikimedia.org/wikipedia/commons/thumb/5/52/Goa_beach.jpg/800px-Goa_beach.jpg",
  kolkata: "https://upload.wikimedia.org/wikipedia/commons/thumb/d/d4/Victoria_Memorial_Illuminated_at_Night.jpg/800px-Victoria_Memorial_Illuminated_at_Night.jpg",
  ranthambore: "https://upload.wikimedia.org/wikipedia/commons/thumb/b/b3/Bengal_tiger_%28Panthera_tigris_tigris%29_female_3_crop.jpg/800px-Bengal_tiger_%28Panthera_tigris_tigris%29_female_3_crop.jpg",
  delhi: "https://upload.wikimedia.org/wikipedia/commons/thumb/0/09/India_Gate_in_New_Delhi_03-2016.jpg/800px-India_Gate_in_New_Delhi_03-2016.jpg",
  mumbai: "https://upload.wikimedia.org/wikipedia/commons/thumb/8/8e/Gateway_of_India_%28Mumbai%29.jpg/800px-Gateway_of_India_%28Mumbai%29.jpg",
  udaipur: "https://upload.wikimedia.org/wikipedia/commons/thumb/d/dd/Udaipur_City_Palace_Lake_Pichola_Rajasthan_India.jpg/800px-Udaipur_City_Palace_Lake_Pichola_Rajasthan_India.jpg",
  pushkar: "https://upload.wikimedia.org/wikipedia/commons/thumb/8/87/Pushkar_lake_and_ghats.jpg/800px-Pushkar_lake_and_ghats.jpg",
  hyderabad: "https://upload.wikimedia.org/wikipedia/commons/thumb/f/f7/Charminar_Hyderabad_1.jpg/800px-Charminar_Hyderabad_1.jpg",
  chennai: "https://upload.wikimedia.org/wikipedia/commons/thumb/c/cc/Kapaleeshwarar_Temple_Chennai_India.jpg/800px-Kapaleeshwarar_Temple_Chennai_India.jpg",
  varanasi: "https://upload.wikimedia.org/wikipedia/commons/thumb/1/1a/Varanasi_Ghat_01.jpg/800px-Varanasi_Ghat_01.jpg",
  kota: "https://upload.wikimedia.org/wikipedia/commons/thumb/8/8d/Seven_Wonders_Park_Kota.jpg/800px-Seven_Wonders_Park_Kota.jpg",
  thanjavur: "https://upload.wikimedia.org/wikipedia/commons/thumb/1/14/Brihadeeswarar_Temple_at_Thanjavur.jpg/800px-Brihadeeswarar_Temple_at_Thanjavur.jpg",
  ajmer: "https://upload.wikimedia.org/wikipedia/commons/thumb/3/36/Ajmer_Sharif_Dargah.jpg/800px-Ajmer_Sharif_Dargah.jpg",
  "city palace": "https://upload.wikimedia.org/wikipedia/commons/thumb/d/dd/Udaipur_City_Palace_Lake_Pichola_Rajasthan_India.jpg/800px-Udaipur_City_Palace_Lake_Pichola_Rajasthan_India.jpg",
  "lake pichola": "https://upload.wikimedia.org/wikipedia/commons/thumb/2/22/Lake_Pichola_Udaipur.jpg/800px-Lake_Pichola_Udaipur.jpg",
  "jag mandir": "https://upload.wikimedia.org/wikipedia/commons/thumb/1/1b/Jag_Mandir_Palace.jpg/800px-Jag_Mandir_Palace.jpg",
  "monsoon palace": "https://upload.wikimedia.org/wikipedia/commons/thumb/9/90/Monsoon_Palace_Sajjangarh.jpg/800px-Monsoon_Palace_Sajjangarh.jpg",
  "ambrai": "https://upload.wikimedia.org/wikipedia/commons/thumb/7/7b/Ambrai_Ghat_Udaipur.jpg/800px-Ambrai_Ghat_Udaipur.jpg",
  "hathi pole": "https://upload.wikimedia.org/wikipedia/commons/thumb/5/52/Hathi_Pol_Udaipur.jpg/800px-Hathi_Pol_Udaipur.jpg",
  "bapu bazaar": "https://upload.wikimedia.org/wikipedia/commons/thumb/6/69/Bapu_Bazar_Jaipur.jpg/800px-Bapu_Bazar_Jaipur.jpg",
  "johari": "https://upload.wikimedia.org/wikipedia/commons/thumb/5/5f/Johari_Bazar_Jaipur.jpg/800px-Johari_Bazar_Jaipur.jpg",
  "amber": "https://upload.wikimedia.org/wikipedia/commons/thumb/2/23/Amer_Fort_Jaipur_Rajasthan.jpg/800px-Amer_Fort_Jaipur_Rajasthan.jpg",
  "hawa mahal": "https://upload.wikimedia.org/wikipedia/commons/thumb/1/15/Hawa_Mahal_1.jpg/800px-Hawa_Mahal_1.jpg",
  "jal mahal": "https://upload.wikimedia.org/wikipedia/commons/thumb/c/c5/Jal_Mahal_Jaipur.jpg/800px-Jal_Mahal_Jaipur.jpg",
  "jantar mantar": "https://upload.wikimedia.org/wikipedia/commons/thumb/b/b3/Jantar_Mantar_Jaipur_01.jpg/800px-Jantar_Mantar_Jaipur_01.jpg",
  "taj mahal": "https://upload.wikimedia.org/wikipedia/commons/thumb/c/c8/Taj_Mahal_in_March_2004.jpg/800px-Taj_Mahal_in_March_2004.jpg"
};

let serverFile = fs.readFileSync('server.ts', 'utf8');

// The file has a section starting with `const destinationImages: Record<string, string> = {`
// Let's just use regex to replace all values inside this object, or rewrite the file.
// Since it's typescript, we can replace the block.
const startStr = 'const destinationImages: Record<string, string> = {';
const startIndex = serverFile.indexOf(startStr);

if (startIndex !== -1) {
    let braceCount = 0;
    let endIndex = -1;
    for (let i = startIndex + startStr.length - 1; i < serverFile.length; i++) {
        if (serverFile[i] === '{') braceCount++;
        else if (serverFile[i] === '}') {
            braceCount--;
            if (braceCount === 0) {
                endIndex = i;
                break;
            }
        }
    }
    if (endIndex !== -1) {
        let newBlock = startStr + '\n';
        for (const [key, val] of Object.entries(destinationImages)) {
            newBlock += `  "${key}": "${val}",\n`;
        }
        newBlock += '}';
        serverFile = serverFile.substring(0, startIndex) + newBlock + serverFile.substring(endIndex + 1);
        fs.writeFileSync('server.ts', serverFile);
        console.log('Replaced destinationImages in server.ts');
    } else {
        console.log('Could not find end of destinationImages in server.ts');
    }
} else {
    console.log('Could not find destinationImages in server.ts');
}
