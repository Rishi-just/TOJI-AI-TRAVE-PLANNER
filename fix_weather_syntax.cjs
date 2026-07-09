const fs = require('fs');
let content = fs.readFileSync('src/pages/Weather.tsx', 'utf8');

content = content.replace('</>)}</main>', '</>)}</div></main>');

fs.writeFileSync('src/pages/Weather.tsx', content);
