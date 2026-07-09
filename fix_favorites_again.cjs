const fs = require('fs');

let favContent = fs.readFileSync('src/pages/Favorites.tsx', 'utf8');
favContent = favContent.replace(
  '"https://upload.wikimedia.org/wikipedia/commons/thumb/3/3c/Kiyomizu.jpg/800px-Kiyomizu.jpg"',
  '"https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?q=80&w=600&auto=format&fit=crop"'
);
favContent = favContent.replace(
  '"https://upload.wikimedia.org/wikipedia/commons/thumb/b/b8/10127_Berner_Alpen_Pr%C3%AAles.jpg/800px-10127_Berner_Alpen_Pr%C3%AAles.jpg"',
  '"https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?q=80&w=600&auto=format&fit=crop"'
);
fs.writeFileSync('src/pages/Favorites.tsx', favContent);
