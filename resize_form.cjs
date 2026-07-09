const fs = require('fs');
let content = fs.readFileSync('src/pages/AITripPlanner.tsx', 'utf8');

// Title size and margin
content = content.replace('text-4xl font-bold text-white mb-3', 'text-3xl font-bold text-white mb-2');
content = content.replace('<div className="mb-10">', '<div className="mb-6">');
content = content.replace('text-slate-400 text-sm mb-6', 'text-slate-400 text-sm mb-4');

// Form container padding
content = content.replace('shadow-2xl p-8 relative', 'shadow-2xl p-6 relative');
content = content.replace('mx-auto pb-20 relative', 'mx-auto pb-8 relative');

// Section space-y
content = content.replace(/className="space-y-8/g, 'className="space-y-5');
content = content.replace(/className="space-y-6/g, 'className="space-y-4');
content = content.replace(/className="space-y-4/g, 'className="space-y-3');

// Label sizes
content = content.replace(/text-lg font-bold text-white/g, 'text-base font-bold text-white');

// Inputs size
content = content.replace(/px-6 py-4 text-white/g, 'px-4 py-3 text-sm text-white');

// Grids and gaps
content = content.replace(/gap-8/g, 'gap-5');
content = content.replace(/gap-6/g, 'gap-4');
// We won't replace all gap-4 globally, only specific ones

// Travelers buttons
content = content.replace(/w-12 h-12/g, 'w-10 h-10');
content = content.replace(/text-2xl font-bold text-white/g, 'text-xl font-bold text-white');

// Select buttons
content = content.replace(/px-5 py-3 rounded-xl/g, 'px-4 py-2 rounded-xl');
content = content.replace(/py-3\.5 px-4/g, 'py-2.5 px-3');
content = content.replace(/py-3 px-4/g, 'py-2.5 px-3');

// Travel style blocks
content = content.replace(/p-6 rounded-2xl/g, 'p-4 rounded-xl');
content = content.replace(/<span className="text-2xl">/g, '<span className="text-xl">');

// Form review block
content = content.replace(/p-8 border border-white\/5 space-y-6/g, 'p-6 border border-white/5 space-y-4');

// Submit button
content = content.replace(/px-12 py-4 rounded-full font-bold text-lg/g, 'px-8 py-3 rounded-full font-bold text-base');

// Navigation buttons container
content = content.replace('mt-12 pt-8 border-t', 'mt-8 pt-5 border-t');

// Navigation buttons
content = content.replace(/px-6 py-3 rounded-xl/g, 'px-5 py-2.5 rounded-xl');
content = content.replace(/px-8 py-3 rounded-xl/g, 'px-6 py-2.5 rounded-xl');

fs.writeFileSync('src/pages/AITripPlanner.tsx', content);
