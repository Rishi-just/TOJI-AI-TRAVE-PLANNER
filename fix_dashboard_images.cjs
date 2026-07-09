const fs = require('fs');
let content = fs.readFileSync('src/pages/Dashboard.tsx', 'utf8');

content = content.replace(
  'image="https://upload.wikimedia.org/wikipedia/commons/thumb/6/6f/Evening_view%2C_City_Palace%2C_Udaipur.jpg/800px-Evening_view%2C_City_Palace%2C_Udaipur.jpg"',
  'image="https://images.unsplash.com/photo-1590050752117-238cb0fb12b1?q=80&w=400&auto=format&fit=crop"'
);

content = content.replace(
  'image="https://upload.wikimedia.org/wikipedia/commons/thumb/9/99/Mehrangarh_Fort_sanhita.jpg/800px-Mehrangarh_Fort_sanhita.jpg"',
  'image="https://images.unsplash.com/photo-1599661046289-e31897846e41?q=80&w=400&auto=format&fit=crop"'
);

content = content.replace(
  'image="https://upload.wikimedia.org/wikipedia/commons/thumb/4/46/Jaisalmer_Fort.jpg/800px-Jaisalmer_Fort.jpg"',
  'image="https://images.unsplash.com/photo-1587595431973-160d0d94add1?q=80&w=400&auto=format&fit=crop"'
);

fs.writeFileSync('src/pages/Dashboard.tsx', content);
