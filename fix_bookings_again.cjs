const fs = require('fs');

let content = fs.readFileSync('src/pages/Bookings.tsx', 'utf8');
content = content.replace(
  '"https://upload.wikimedia.org/wikipedia/commons/thumb/1/1a/Burj_Al_Arab_2001.jpg/800px-Burj_Al_Arab_2001.jpg"',
  '"https://images.unsplash.com/photo-1566073771259-6a8506099945?q=80&w=400&auto=format&fit=crop"'
);
fs.writeFileSync('src/pages/Bookings.tsx', content);
