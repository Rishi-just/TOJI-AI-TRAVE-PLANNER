const fs = require('fs');
let content = fs.readFileSync('server.ts', 'utf8');

const target = `  if (!skipDestinationCheck) {`;
const replacement = `
async function fetchWikipediaImage(query: string, skipDestinationCheck: boolean = false): Promise<string | undefined> {
  if (!skipDestinationCheck) {`;

content = content.replace(target, replacement);
fs.writeFileSync('server.ts', content);
