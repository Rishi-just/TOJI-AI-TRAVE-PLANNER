const fs = require('fs');

let favContent = fs.readFileSync('src/pages/Favorites.tsx', 'utf8');
favContent = favContent.replace(
  /"https:\/\/images\.unsplash\.com\/photo-[^"]*"/g,
  function(match) {
    if (match.includes('1493976040374')) return '"https://upload.wikimedia.org/wikipedia/commons/thumb/3/3c/Kiyomizu.jpg/800px-Kiyomizu.jpg"';
    if (match.includes('1531366936337')) return '"https://upload.wikimedia.org/wikipedia/commons/thumb/b/b8/10127_Berner_Alpen_Pr%C3%AAles.jpg/800px-10127_Berner_Alpen_Pr%C3%AAles.jpg"';
    return match;
  }
);
fs.writeFileSync('src/pages/Favorites.tsx', favContent);

let jourContent = fs.readFileSync('src/pages/TravelJournal.tsx', 'utf8');
jourContent = jourContent.replace(
  /"https:\/\/images\.unsplash\.com\/photo-[^"]*"/g,
  function(match) {
    if (match.includes('1528360983277')) return '"https://upload.wikimedia.org/wikipedia/commons/thumb/8/87/Fushimi_Inari-taisha%2C_Kyoto%2C_Japan_%2849985934662%29.jpg/800px-Fushimi_Inari-taisha%2C_Kyoto%2C_Japan_%2849985934662%29.jpg"';
    if (match.includes('1480796927426')) return '"https://upload.wikimedia.org/wikipedia/commons/thumb/0/07/Shibuya_Crossing_from_above_-_2018.jpg/800px-Shibuya_Crossing_from_above_-_2018.jpg"';
    if (match.includes('1504280665355')) return '"https://upload.wikimedia.org/wikipedia/commons/thumb/c/cf/Dotonbori_at_night_%282015-11-20%29_1.jpg/800px-Dotonbori_at_night_%282015-11-20%29_1.jpg"';
    return match;
  }
);
fs.writeFileSync('src/pages/TravelJournal.tsx', jourContent);
