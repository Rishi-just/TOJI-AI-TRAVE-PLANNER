const fs = require('fs');
let content = fs.readFileSync('server.ts', 'utf8');

content = content.replace(
  /walkingPreference: transportation\.toLowerCase\(\)\.includes\('walk'\) \? 'high' : 'medium',/g,
  "walkingPreference: (transportation || 'Transit').toLowerCase().includes('walk') ? 'high' : 'medium',"
);

fs.writeFileSync('server.ts', content);
