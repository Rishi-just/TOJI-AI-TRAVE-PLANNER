const fs = require('fs');
let content = fs.readFileSync('src/pages/Favorites.tsx', 'utf8');

const oldDestinationsList = `const DESTINATIONS = [
  { id: 1, name: "Kyoto, Japan", image: "https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?q=80&w=600&auto=format&fit=crop", price: "$1,200", rating: "4.9" },
  { id: 2, name: "Swiss Alps", image: "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?q=80&w=600&auto=format&fit=crop", price: "$2,500", rating: "4.8" }
];`;

content = content.replace(oldDestinationsList, 'const DESTINATIONS: any[] = [];');

const oldGrid = `<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {DESTINATIONS.map((dest) => (`;
        
const newGrid = `{DESTINATIONS.length === 0 ? (
        <div className="flex-1 flex flex-col items-center justify-center text-center mt-20">
          <Heart size={48} className="text-white/10 mb-4" />
          <p className="text-slate-400">No favorites yet. Start exploring!</p>
        </div>
      ) : (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {DESTINATIONS.map((dest) => (`
content = content.replace(oldGrid, newGrid);

const oldGridEnd = `        ))}
      </div>`;
const newGridEnd = `        ))}
      </div>
      )}`;
content = content.replace(oldGridEnd, newGridEnd);

fs.writeFileSync('src/pages/Favorites.tsx', content);
