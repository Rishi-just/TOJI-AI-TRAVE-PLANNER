const fs = require('fs');
let content = fs.readFileSync('server.ts', 'utf8');

content = content.replace(
  /app\.listen\(port, '0\.0\.0\.0', \(\) => \{\s+\/\/ \(`Aura Server running on http:\/\/0\.0\.0\.0:\$\{port\}`\);\s+\}\);/,
  `const server = app.listen(port, '0.0.0.0', () => {
    // (\`Aura Server running on http://0.0.0.0:\${port}\`);
  });
  server.setTimeout(600000);`
);

fs.writeFileSync('server.ts', content);
