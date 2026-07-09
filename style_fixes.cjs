const fs = require('fs');
let content = fs.readFileSync('src/pages/AITripPlanner.tsx', 'utf8');

content = content.replace(/<label className="flex items-center gap-2 text-lg font-bold text-(violet-400|white)">/g, '<label className="flex items-center gap-2 text-lg font-bold text-white">');
content = content.replace(/<MapPin size={20} \/>/g, '<MapPin size={20} className="text-violet-500" />');
content = content.replace(/<Users size={20} \/>/g, '<Users size={20} className="text-violet-500" />');
content = content.replace(/<Plane size={20} \/>/g, '<Plane size={20} className="text-violet-500" />');
content = content.replace(/<Car size={20} \/>/g, '<Car size={20} className="text-violet-500" />');
content = content.replace(/<Heart size={20} \/>/g, '<Heart size={20} className="text-violet-500" />');
content = content.replace(/<Zap size={20} \/>/g, '<Zap size={20} className="text-violet-500" />');

fs.writeFileSync('src/pages/AITripPlanner.tsx', content);
