const fs = require('fs');
let content = fs.readFileSync('server.ts', 'utf8');

const target = `  if (!skipDestinationCheck) {`;
const replacement = `  query = query.replace(/^(Explore|Visit|See|Discover|Experience|Tour|Go to|Walk through|Enjoy|Attend|Watch|Shop at|Relax at|Hike|Trek) /i, "");
  if (!skipDestinationCheck) {`;

content = content.replace(target, replacement);
fs.writeFileSync('server.ts', content);
