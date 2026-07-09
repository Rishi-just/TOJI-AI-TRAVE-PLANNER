const fs = require('fs');

let jourContent = fs.readFileSync('src/pages/TravelJournal.tsx', 'utf8');
jourContent = jourContent.replace(
  '"https://upload.wikimedia.org/wikipedia/commons/thumb/8/87/Fushimi_Inari-taisha%2C_Kyoto%2C_Japan_%2849985934662%29.jpg/800px-Fushimi_Inari-taisha%2C_Kyoto%2C_Japan_%2849985934662%29.jpg"',
  '"https://images.unsplash.com/photo-1528360983277-13d401cdc186?q=80&w=600&auto=format&fit=crop"'
);
jourContent = jourContent.replace(
  '"https://upload.wikimedia.org/wikipedia/commons/thumb/0/07/Shibuya_Crossing_from_above_-_2018.jpg/800px-Shibuya_Crossing_from_above_-_2018.jpg"',
  '"https://images.unsplash.com/photo-1480796927426-f609979314bd?q=80&w=600&auto=format&fit=crop"'
);
jourContent = jourContent.replace(
  '"https://upload.wikimedia.org/wikipedia/commons/thumb/c/cf/Dotonbori_at_night_%282015-11-20%29_1.jpg/800px-Dotonbori_at_night_%282015-11-20%29_1.jpg"',
  '"https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?q=80&w=600&auto=format&fit=crop"'
);
fs.writeFileSync('src/pages/TravelJournal.tsx', jourContent);
