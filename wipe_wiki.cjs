const fs = require('fs');
let content = fs.readFileSync('server.ts', 'utf8');

content = content.replace(/https:\/\/upload\.wikimedia\.org[^\s"']+/g, 'https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?q=80&w=1000&auto=format&fit=crop');

fs.writeFileSync('server.ts', content);
