const fs = require('fs');
let content = fs.readFileSync('src/pages/Weather.tsx', 'utf8');

const oldFunc = `export default function Weather() {
  return (
    <main className="flex-1 flex flex-col p-8 z-10 overflow-y-auto">`;

const newFunc = `export default function Weather() {
  const [plannedTrip, setPlannedTrip] = React.useState<any>(null);
  React.useEffect(() => {
    const tripStr = localStorage.getItem('planned_trip');
    if (tripStr) {
      try { setPlannedTrip(JSON.parse(tripStr)); } catch (e) {}
    }
  }, []);

  return (
    <main className="flex-1 flex flex-col p-8 z-10 overflow-y-auto">`;
content = content.replace(oldFunc, newFunc);

const oldKyoto = `Current: Kyoto, Japan`;
const newKyoto = `{plannedTrip ? \`Current: \${plannedTrip.destination}\` : 'No Destination Selected'}`;
content = content.replace(oldKyoto, newKyoto);

const oldContentStart = `<div className="max-w-2xl">`;
const newContentStart = `<div className="max-w-2xl">
        {!plannedTrip ? (
          <div className="bg-[#1A1625] border border-white/5 rounded-[24px] p-10 text-center shadow-lg">
            <p className="text-slate-400">Plan a trip first to see local weather data.</p>
          </div>
        ) : (
          <>`;
content = content.replace(oldContentStart, newContentStart);

const oldEnd = `</main>`;
const newEnd = `</>)}</div></main>`;
content = content.replace(oldEnd, newEnd);

fs.writeFileSync('src/pages/Weather.tsx', content);
