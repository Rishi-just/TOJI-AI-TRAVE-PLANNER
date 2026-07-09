const fs = require('fs');
let content = fs.readFileSync('server.ts', 'utf8');

content = content.replace(
  /const res = await fetchWithTimeout\(url, \{\}, 2500\);/g,
  "const res = await fetchWithTimeout(url, { headers: { 'User-Agent': 'AuraTravelPlanner/1.0 (contact@example.com)' } }, 2500);"
);

fs.writeFileSync('server.ts', content);
