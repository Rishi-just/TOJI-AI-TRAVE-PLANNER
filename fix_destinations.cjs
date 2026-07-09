const fs = require('fs');
let content = fs.readFileSync('src/pages/Destinations.tsx', 'utf8');

const oldDestinationsList = `const DESTINATIONS = [
  { id: 1, name: "Jaipur, Rajasthan", image: "https://images.unsplash.com/photo-1598324789736-4861f89564a0?q=80&w=800&auto=format&fit=crop", price: "₹25,000", rating: "4.9" },
  { id: 2, name: "Udaipur, Rajasthan", image: "https://images.unsplash.com/photo-1590050752117-238cb0fb12b1?q=80&w=800&auto=format&fit=crop", price: "₹35,000", rating: "4.8" },
  { id: 3, name: "Jodhpur, Rajasthan", image: "https://images.unsplash.com/photo-1599661046289-e31897846e41?q=80&w=800&auto=format&fit=crop", price: "₹28,000", rating: "4.7" },
  { id: 4, name: "Jaisalmer, Rajasthan", image: "https://images.unsplash.com/photo-1587595431973-160d0d94add1?q=80&w=800&auto=format&fit=crop", price: "₹30,000", rating: "4.9" },
  { id: 5, name: "Pushkar, Rajasthan", image: "https://images.unsplash.com/photo-1517427677506-ade074eb1432?q=80&w=800&auto=format&fit=crop", price: "₹18,000", rating: "4.8" },
  { id: 6, name: "Taj Mahal, Agra", image: "https://images.unsplash.com/photo-1524492412937-b28074a5d7da?q=80&w=800&auto=format&fit=crop", price: "₹15,000", rating: "4.9" },
  { id: 7, name: "Varanasi, UP", image: "https://images.unsplash.com/photo-1561359313-0639aad49ca6?q=80&w=800&auto=format&fit=crop", price: "₹22,000", rating: "4.6" },
  { id: 8, name: "Kerala Backwaters", image: "https://images.unsplash.com/photo-1602216056096-3b40cc0c9944?q=80&w=800&auto=format&fit=crop", price: "₹40,000", rating: "4.8" },
];`;

content = content.replace(oldDestinationsList, '');

const oldDefaultExport = `export default function Destinations() {`;
const newDefaultExport = `export default function Destinations() {
  const [plannedTrip, setPlannedTrip] = React.useState<any>(null);
  React.useEffect(() => {
    const tripStr = localStorage.getItem('planned_trip');
    if (tripStr) {
      try { setPlannedTrip(JSON.parse(tripStr)); } catch (e) {}
    }
  }, []);

  const DESTINATIONS = plannedTrip ? [
    {
      id: 1, 
      name: plannedTrip.destination, 
      image: "https://images.unsplash.com/photo-1488646953014-85cb44e25828?q=80&w=800&auto=format&fit=crop",
      price: "$0",
      rating: "N/A"
    }
  ] : [];
`;
content = content.replace(oldDefaultExport, newDefaultExport);

const oldGrid = `<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {DESTINATIONS.map((dest) => (`;
const newGrid = `
      {DESTINATIONS.length === 0 ? (
        <div className="flex-1 flex items-center justify-center">
           <p className="text-slate-400">No destinations found. Plan a trip first!</p>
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

fs.writeFileSync('src/pages/Destinations.tsx', content);
