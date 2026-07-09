const fs = require('fs');
let content = fs.readFileSync('src/pages/Bookings.tsx', 'utf8');

content = content.replace(
  /image: 'https:\/\/upload.wikimedia.org\/wikipedia\/commons\/thumb\/5\/56\/LakeUnionHouseboat.jpg\/960px-LakeUnionHouseboat.jpg'/,
  "image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/e/e4/Alappuzha_Boat_Beauty_W.jpg/960px-Alappuzha_Boat_Beauty_W.jpg'"
);

fs.writeFileSync('src/pages/Bookings.tsx', content);
