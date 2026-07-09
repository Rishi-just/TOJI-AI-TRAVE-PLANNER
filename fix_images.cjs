const fs = require('fs');
let content = fs.readFileSync('server.ts', 'utf8');

const regex = /async function fetchGoogleImageSearch[\s\S]*?return undefined;\n}/;
content = content.replace(regex, `async function fetchGoogleImageSearch(query: string): Promise<string | undefined> {
  return undefined; // Disabled to prevent hanging
}`);

fs.writeFileSync('server.ts', content);
