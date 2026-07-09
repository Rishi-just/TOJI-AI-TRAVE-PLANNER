const fs = require('fs');
let content = fs.readFileSync('server.ts', 'utf8');

const regex = /const ensureUnique = \([\s\S]*?return getNextFallbackImage\(\);\n  \};/m;
content = content.replace(regex, 'const ensureUnique = (url: string) => url;');

fs.writeFileSync('server.ts', content);
