const fs = require('fs');
let content = fs.readFileSync('src/pages/AITripPlanner.tsx', 'utf8');

const newAccommodations = `const ACCOMMODATIONS = [
  { label: "Luxury Hotel", image: "https://upload.wikimedia.org/wikipedia/commons/thumb/6/69/Udaipur_City_Palace.jpg/960px-Udaipur_City_Palace.jpg" },
  { label: "Boutique Hotel", image: "https://upload.wikimedia.org/wikipedia/commons/6/6e/MadisonHotelFront.jpg" },
  { label: "Budget Hotel", image: "https://upload.wikimedia.org/wikipedia/commons/thumb/6/67/Bjerka_Motel_B.JPG/960px-Bjerka_Motel_B.JPG" },
  { label: "Apartment", image: "https://upload.wikimedia.org/wikipedia/commons/thumb/4/46/Sittingroom-edit1.jpg/960px-Sittingroom-edit1.jpg" },
  { label: "Hostel", image: "https://upload.wikimedia.org/wikipedia/commons/e/e8/Hostel_Dormitory.jpg" },
  { label: "Resort", image: "https://upload.wikimedia.org/wikipedia/commons/thumb/8/83/Jag_Mandir%2C_Udaipur.jpg/960px-Jag_Mandir%2C_Udaipur.jpg" },
  { label: "Airbnb", image: "https://upload.wikimedia.org/wikipedia/commons/1/12/Country_cottage%2C_Inch_Island_-_geograph.org.uk_-_3951065_%28cropped%29.jpg" }
];`;

content = content.replace(/const ACCOMMODATIONS = \[[\s\S]*?\];/m, newAccommodations);
fs.writeFileSync('src/pages/AITripPlanner.tsx', content);
