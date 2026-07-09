const fs = require('fs');
let content = fs.readFileSync('src/pages/Destinations.tsx', 'utf8');

content = content.replace(
  '"https://upload.wikimedia.org/wikipedia/commons/thumb/4/41/East_facade_Hawa_Mahal_Jaipur_from_ground_level_%28July_2022%29_-_img_01.jpg/800px-East_facade_Hawa_Mahal_Jaipur_from_ground_level_%28July_2022%29_-_img_01.jpg"',
  '"https://images.unsplash.com/photo-1598324789736-4861f89564a0?q=80&w=800&auto=format&fit=crop"'
);

content = content.replace(
  '"https://upload.wikimedia.org/wikipedia/commons/thumb/6/6f/Evening_view%2C_City_Palace%2C_Udaipur.jpg/800px-Evening_view%2C_City_Palace%2C_Udaipur.jpg"',
  '"https://images.unsplash.com/photo-1590050752117-238cb0fb12b1?q=80&w=800&auto=format&fit=crop"'
);

content = content.replace(
  '"https://upload.wikimedia.org/wikipedia/commons/thumb/9/99/Mehrangarh_Fort_sanhita.jpg/800px-Mehrangarh_Fort_sanhita.jpg"',
  '"https://images.unsplash.com/photo-1599661046289-e31897846e41?q=80&w=800&auto=format&fit=crop"'
);

content = content.replace(
  '"https://upload.wikimedia.org/wikipedia/commons/thumb/4/46/Jaisalmer_Fort.jpg/800px-Jaisalmer_Fort.jpg"',
  '"https://images.unsplash.com/photo-1587595431973-160d0d94add1?q=80&w=800&auto=format&fit=crop"'
);

content = content.replace(
  '"https://upload.wikimedia.org/wikipedia/commons/thumb/d/d0/Pushkar.jpg/800px-Pushkar.jpg"',
  '"https://images.unsplash.com/photo-1517427677506-ade074eb1432?q=80&w=800&auto=format&fit=crop"'
);

content = content.replace(
  '"https://upload.wikimedia.org/wikipedia/commons/thumb/1/1d/Taj_Mahal_%28Edited%29.jpeg/800px-Taj_Mahal_%28Edited%29.jpeg"',
  '"https://images.unsplash.com/photo-1524492412937-b28074a5d7da?q=80&w=800&auto=format&fit=crop"'
);

content = content.replace(
  '"https://upload.wikimedia.org/wikipedia/commons/thumb/0/0e/Varanasi%2C_India%2C_Ghats%2C_Cremation_ceremony_in_progress.jpg/800px-Varanasi%2C_India%2C_Ghats%2C_Cremation_ceremony_in_progress.jpg"',
  '"https://images.unsplash.com/photo-1561359313-0639aad49ca6?q=80&w=800&auto=format&fit=crop"'
);

content = content.replace(
  '"https://upload.wikimedia.org/wikipedia/commons/thumb/e/ee/House_Boat_DSW.jpg/800px-House_Boat_DSW.jpg"',
  '"https://images.unsplash.com/photo-1602216056096-3b40cc0c9944?q=80&w=800&auto=format&fit=crop"'
);

fs.writeFileSync('src/pages/Destinations.tsx', content);
