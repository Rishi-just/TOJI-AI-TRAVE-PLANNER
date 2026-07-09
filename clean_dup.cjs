const fs = require('fs');
let content = fs.readFileSync('server.ts', 'utf8');

const regex = /async function fetchDestinationImage[\s\S]*?return getNextFallbackImage\(\);\n}\n\nasync function fetchDestinationImage/m;
content = content.replace(regex, "async function fetchDestinationImage");

fs.writeFileSync('server.ts', content);
