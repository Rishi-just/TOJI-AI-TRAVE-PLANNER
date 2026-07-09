const fs = require('fs');
let content = fs.readFileSync('src/pages/Bookings.tsx', 'utf8');

// Boutique 1
content = content.replace(
  /image: 'https:\/\/upload.wikimedia.org\/wikipedia\/commons\/thumb\/4\/41\/East_facade_Hawa_Mahal_Jaipur_from_ground_level_%28July_2022%29_-_img_01.jpg\/960px-East_facade_Hawa_Mahal_Jaipur_from_ground_level_%28July_2022%29_-_img_01.jpg'/,
  "image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/2/2e/Samode_Palace%2C_Jaipur.jpg/800px-Samode_Palace%2C_Jaipur.jpg'"
);

// Boutique 2
content = content.replace(
  /image: 'https:\/\/upload.wikimedia.org\/wikipedia\/commons\/thumb\/4\/41\/East_facade_Hawa_Mahal_Jaipur_from_ground_level_%28July_2022%29_-_img_01.jpg\/960px-East_facade_Hawa_Mahal_Jaipur_from_ground_level_%28July_2022%29_-_img_01.jpg'/,
  "image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/d/df/Neemrana_Fort.jpg/960px-Neemrana_Fort.jpg'"
);

// Hostel 2 (since Hostel 1 is Varanasi Ghat)
content = content.replace(
  /image: 'https:\/\/upload.wikimedia.org\/wikipedia\/commons\/thumb\/4\/41\/East_facade_Hawa_Mahal_Jaipur_from_ground_level_%28July_2022%29_-_img_01.jpg\/960px-East_facade_Hawa_Mahal_Jaipur_from_ground_level_%28July_2022%29_-_img_01.jpg'/,
  "image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/d/dd/Wide_angle_of_Galigopuram_of_Virupaksha_Temple%2C_Hampi_%2804%29_%28cropped%29.jpg/960px-Wide_angle_of_Galigopuram_of_Virupaksha_Temple%2C_Hampi_%2804%29_%28cropped%29.jpg'"
);

// Airbnb 1
content = content.replace(
  /image: 'https:\/\/upload.wikimedia.org\/wikipedia\/commons\/thumb\/4\/41\/East_facade_Hawa_Mahal_Jaipur_from_ground_level_%28July_2022%29_-_img_01.jpg\/960px-East_facade_Hawa_Mahal_Jaipur_from_ground_level_%28July_2022%29_-_img_01.jpg'/,
  "image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/5/56/LakeUnionHouseboat.jpg/960px-LakeUnionHouseboat.jpg'"
);

// Airbnb 2
content = content.replace(
  /image: 'https:\/\/upload.wikimedia.org\/wikipedia\/commons\/thumb\/4\/41\/East_facade_Hawa_Mahal_Jaipur_from_ground_level_%28July_2022%29_-_img_01.jpg\/960px-East_facade_Hawa_Mahal_Jaipur_from_ground_level_%28July_2022%29_-_img_01.jpg'/,
  "image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/2/24/Marine_Drive%2C_Mumbai.jpg/800px-Marine_Drive%2C_Mumbai.jpg'"
);

// Fallback 1 (was Varanasi Ghat)
content = content.replace(
  /image: 'https:\/\/upload.wikimedia.org\/wikipedia\/commons\/thumb\/1\/1a\/Varanasi_Ghat_01.jpg\/800px-Varanasi_Ghat_01.jpg'/,
  "image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/9/9f/Lake_Pichola_Udaipur_Rajasthan_India.jpg/960px-Lake_Pichola_Udaipur_Rajasthan_India.jpg'"
);

// Fallback 2 (was Udaipur City Palace)
content = content.replace(
  /image: 'https:\/\/upload.wikimedia.org\/wikipedia\/commons\/thumb\/6\/69\/Udaipur_City_Palace.jpg\/960px-Udaipur_City_Palace.jpg'/,
  "image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/8/83/Jag_Mandir%2C_Udaipur.jpg/960px-Jag_Mandir%2C_Udaipur.jpg'"
);

fs.writeFileSync('src/pages/Bookings.tsx', content);
