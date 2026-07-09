const fs = require('fs');
let content = fs.readFileSync('src/server/ai.ts', 'utf8');

content = content.replace(/gemini-3\.5-flash/g, 'gemini-2.5-flash');

fs.writeFileSync('src/server/ai.ts', content);
