const fs = require('fs');
let content = fs.readFileSync('src/pages/AITripPlanner.tsx', 'utf8');

// I'll make sure the label matches:
content = content.replace(
  '<label className="flex items-center gap-2 text-lg font-bold text-violet-400">',
  '<label className="flex items-center gap-2 text-lg font-bold text-white">'
);

fs.writeFileSync('src/pages/AITripPlanner.tsx', content);
