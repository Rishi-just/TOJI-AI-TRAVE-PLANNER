const fs = require('fs');
let content = fs.readFileSync('src/pages/TravelJournal.tsx', 'utf8');

const oldEntries = `const ENTRIES = [
  { id: 1, img: "https://images.unsplash.com/photo-1528360983277-13d401cdc186?q=80&w=600&auto=format&fit=crop", text: "Fushimi Inari at dawn.", location: "Kyoto, Japan" },
  { id: 2, img: "https://images.unsplash.com/photo-1480796927426-f609979314bd?q=80&w=600&auto=format&fit=crop", text: "Night vibes in Shibuya.", location: "Tokyo, Japan" },
  { id: 3, img: "https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?q=80&w=600&auto=format&fit=crop", text: "Ramen hunting.", location: "Osaka, Japan" },
];`;

content = content.replace(oldEntries, 'const ENTRIES: any[] = [];');

const oldGrid = `<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {ENTRIES.map(entry => (`;

const newGrid = `{ENTRIES.length === 0 ? (
        <div className="flex-1 flex flex-col items-center justify-center text-center mt-20">
          <Camera size={48} className="text-white/10 mb-4" />
          <p className="text-slate-400">No journal entries yet. Go on a trip!</p>
        </div>
      ) : (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {ENTRIES.map(entry => (`

content = content.replace(oldGrid, newGrid);

const oldGridEnd = `        ))}
      </div>`;
const newGridEnd = `        ))}
      </div>
      )}`;
content = content.replace(oldGridEnd, newGridEnd);

fs.writeFileSync('src/pages/TravelJournal.tsx', content);
