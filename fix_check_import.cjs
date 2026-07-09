const fs = require('fs');
let content = fs.readFileSync('src/pages/AITripPlanner.tsx', 'utf8');
if (!content.includes(' Check ')) {
  content = content.replace('ArrowRight } from \'lucide-react\'', 'ArrowRight, Check } from \'lucide-react\'');
  fs.writeFileSync('src/pages/AITripPlanner.tsx', content);
}
