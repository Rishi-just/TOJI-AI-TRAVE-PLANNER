const fs = require('fs');
let content = fs.readFileSync('src/pages/AITripPlanner.tsx', 'utf8');

const newTravelStyles = `const TRAVEL_STYLES = [
  { id: "luxury", label: "Luxury & Comfort", icon: "✨", image: "https://upload.wikimedia.org/wikipedia/commons/thumb/b/b3/Taj_Mahal_Palace_Hotel_photo.jpg/960px-Taj_Mahal_Palace_Hotel_photo.jpg" },
  { id: "budget", label: "Budget Explorer", icon: "🎒", image: "https://upload.wikimedia.org/wikipedia/commons/thumb/b/b6/Paharganj%2C_across_New_Delhi_Railway_station.jpg/960px-Paharganj%2C_across_New_Delhi_Railway_station.jpg" },
  { id: "balanced", label: "Balanced Discovery", icon: "⚖️", image: "https://upload.wikimedia.org/wikipedia/commons/thumb/d/d0/Pushkar.jpg/960px-Pushkar.jpg" },
  { id: "family", label: "Family Friendly", icon: "👨‍👩‍👧‍👦", image: "https://upload.wikimedia.org/wikipedia/commons/thumb/2/2f/The_Coral_Reef_at_the_Andaman_Islands.jpg/960px-The_Coral_Reef_at_the_Andaman_Islands.jpg" },
  { id: "adventure", label: "Adventure Seeker", icon: "⛰️", image: "https://upload.wikimedia.org/wikipedia/commons/thumb/0/03/Manali_City.jpg/960px-Manali_City.jpg" }
];`;

content = content.replace(/const TRAVEL_STYLES = \[[\s\S]*?\];/m, newTravelStyles);

const newAccommodations = `const ACCOMMODATIONS = [
  { label: "Luxury Hotel", image: "https://upload.wikimedia.org/wikipedia/commons/thumb/6/69/Udaipur_City_Palace.jpg/960px-Udaipur_City_Palace.jpg" },
  { label: "Boutique Hotel", image: "https://upload.wikimedia.org/wikipedia/commons/thumb/e/e6/Patwon_ki_haveli_18.jpg/960px-Patwon_ki_haveli_18.jpg" },
  { label: "Budget Hotel", image: "https://upload.wikimedia.org/wikipedia/commons/thumb/a/a6/Dharamshala_03_%28Cropped%29.jpg/960px-Dharamshala_03_%28Cropped%29.jpg" },
  { label: "Apartment", image: "https://upload.wikimedia.org/wikipedia/commons/thumb/2/24/Marine_Drive%2C_Mumbai.jpg/800px-Marine_Drive%2C_Mumbai.jpg" },
  { label: "Hostel", image: "https://upload.wikimedia.org/wikipedia/commons/thumb/1/1a/Varanasi_Ghat_01.jpg/800px-Varanasi_Ghat_01.jpg" },
  { label: "Resort", image: "https://upload.wikimedia.org/wikipedia/commons/thumb/8/83/Jag_Mandir%2C_Udaipur.jpg/960px-Jag_Mandir%2C_Udaipur.jpg" },
  { label: "Airbnb", image: "https://upload.wikimedia.org/wikipedia/commons/thumb/d/db/Ooty_lake.jpg/960px-Ooty_lake.jpg" }
];`;

content = content.replace(/const ACCOMMODATIONS = \[[\s\S]*?\];/m, newAccommodations);

fs.writeFileSync('src/pages/AITripPlanner.tsx', content);
