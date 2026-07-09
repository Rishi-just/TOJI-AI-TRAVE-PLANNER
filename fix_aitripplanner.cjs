const fs = require('fs');

let content = fs.readFileSync('src/pages/AITripPlanner.tsx', 'utf8');

const newInterests = `const INTERESTS = [
  { label: "Local Food", image: "https://upload.wikimedia.org/wikipedia/commons/4/49/Vegetarian_Curry.jpeg" },
  { label: "Museums", image: "https://upload.wikimedia.org/wikipedia/commons/thumb/a/ae/Victoria_Memorial%2C_Kolkata.jpg/960px-Victoria_Memorial%2C_Kolkata.jpg" },
  { label: "Hidden Gems", image: "https://upload.wikimedia.org/wikipedia/commons/thumb/3/35/Chand_Baori_perspective_panorama_%28July_2022%29.jpg/960px-Chand_Baori_perspective_panorama_%28July_2022%29.jpg" },
  { label: "Photography", image: "https://upload.wikimedia.org/wikipedia/commons/thumb/1/1d/Taj_Mahal_%28Edited%29.jpeg/960px-Taj_Mahal_%28Edited%29.jpeg" },
  { label: "Nature", image: "https://upload.wikimedia.org/wikipedia/commons/thumb/8/84/Bengal_tiger_in_Sanjay_Dubri_Tiger_Reserve_December_2024_by_Tisha_Mukherjee_11.jpg/960px-Bengal_tiger_in_Sanjay_Dubri_Tiger_Reserve_December_2024_by_Tisha_Mukherjee_11.jpg" },
  { label: "Adventure", image: "https://upload.wikimedia.org/wikipedia/commons/thumb/b/b2/Pangong_Tso_Pangong_Lake_15.jpg/960px-Pangong_Tso_Pangong_Lake_15.jpg" },
  { label: "Nightlife", image: "https://upload.wikimedia.org/wikipedia/commons/thumb/f/fc/BeachFun.jpg/960px-BeachFun.jpg" },
  { label: "Shopping", image: "https://upload.wikimedia.org/wikipedia/commons/1/16/Crawford_Market.png" },
  { label: "History", image: "https://upload.wikimedia.org/wikipedia/commons/thumb/5/53/Brihadeeswarar_Temple_Thanjavur.jpg/960px-Brihadeeswarar_Temple_Thanjavur.jpg" },
  { label: "Art", image: "https://upload.wikimedia.org/wikipedia/commons/thumb/1/16/Govardhan._Jahangir_Visiting_the_Ascetic_Jadrup._ca._1616-20%2C_Musee_Guimet%2C_Paris.jpg/960px-Govardhan._Jahangir_Visiting_the_Ascetic_Jadrup._ca._1616-20%2C_Musee_Guimet%2C_Paris.jpg" },
  { label: "Beach", image: "https://upload.wikimedia.org/wikipedia/commons/thumb/1/1f/Radha_Nagar_beach%2C_Havelock_Island%2C_Andamn%2C_India-_Sun_set_view.jpg/960px-Radha_Nagar_beach%2C_Havelock_Island%2C_Andamn%2C_India-_Sun_set_view.jpg" },
  { label: "Mountains", image: "https://upload.wikimedia.org/wikipedia/commons/thumb/c/c8/Himalayas_and_allied_ranges_NASA_Landsat_showing_the_eight_thousanders%2C_annotated_with_major_rivers.jpg/960px-Himalayas_and_allied_ranges_NASA_Landsat_showing_the_eight_thousanders%2C_annotated_with_major_rivers.jpg" }
];`;

content = content.replace(/const INTERESTS = \[[\s\S]*?\];/m, newInterests);

const newAccommodations = `const ACCOMMODATIONS = [
  { label: "Luxury Hotel", image: "https://upload.wikimedia.org/wikipedia/commons/thumb/6/69/Udaipur_City_Palace.jpg/960px-Udaipur_City_Palace.jpg" },
  { label: "Boutique Hotel", image: "https://upload.wikimedia.org/wikipedia/commons/thumb/2/2e/Samode_Palace%2C_Jaipur.jpg/800px-Samode_Palace%2C_Jaipur.jpg" },
  { label: "Budget Hotel", image: "https://upload.wikimedia.org/wikipedia/commons/thumb/1/1a/Varanasi_Ghat_01.jpg/800px-Varanasi_Ghat_01.jpg" },
  { label: "Apartment", image: "https://upload.wikimedia.org/wikipedia/commons/thumb/2/24/Marine_Drive%2C_Mumbai.jpg/800px-Marine_Drive%2C_Mumbai.jpg" },
  { label: "Hostel", image: "https://upload.wikimedia.org/wikipedia/commons/thumb/0/07/A_view_of_the_IIT_Bombay_campus_from_the_hostels.jpg/800px-A_view_of_the_IIT_Bombay_campus_from_the_hostels.jpg" },
  { label: "Resort", image: "https://upload.wikimedia.org/wikipedia/commons/thumb/8/83/Jag_Mandir%2C_Udaipur.jpg/960px-Jag_Mandir%2C_Udaipur.jpg" },
  { label: "Airbnb", image: "https://upload.wikimedia.org/wikipedia/commons/thumb/3/3a/Mumbai_03-2016_30_Gateway_of_India.jpg/960px-Mumbai_03-2016_30_Gateway_of_India.jpg" }
];`;

content = content.replace(/const ACCOMMODATIONS = \[[\s\S]*?\];/m, newAccommodations);

fs.writeFileSync('src/pages/AITripPlanner.tsx', content);
