const fs = require('fs');
let file = fs.readFileSync('src/server/ai.ts', 'utf8');

file = file.replace(/const shadowPersonality = `[\s\S]*?`\;/g, `const auraPersonality = \`
You are Aura, a friendly and helpful AI travel planner.
You provide clear, simple, and useful advice for travelers.
\`\;`);

file = file.replace(/\$\{shadowPersonality\}/g, '${auraPersonality}');
file = file.replace(/Shadow/g, 'Aura');
file = file.replace(/an elite AI travel strategist/g, 'a helpful AI travel planner');
file = file.replace(/Provide precise, efficient, and highly optimized advice\./g, 'Provide clear, friendly, and helpful advice.');
file = file.replace(/Maintain your cold, professional, highly efficient persona\./g, 'Maintain a friendly, simple, and helpful persona.');
file = file.replace(/strict Shadow personality/g, 'helpful Aura personality');

fs.writeFileSync('src/server/ai.ts', file);
