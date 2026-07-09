const fs = require('fs');
let content = fs.readFileSync('src/main.tsx', 'utf8');

// replace did_clear_v1 with did_clear_v2 to force clear on reload
content = content.replace(/did_clear_v1/g, 'did_clear_v2');

fs.writeFileSync('src/main.tsx', content);
