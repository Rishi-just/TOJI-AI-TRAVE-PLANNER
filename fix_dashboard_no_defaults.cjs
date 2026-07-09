const fs = require('fs');

let content = fs.readFileSync('src/pages/Dashboard.tsx', 'utf8');

// Replace standard function with one that uses localStorage
content = content.replace(
  "export default function Dashboard() {",
  `export default function Dashboard() {
  const [plannedTrip, setPlannedTrip] = useState<any>(null);

  React.useEffect(() => {
    const tripStr = localStorage.getItem('planned_trip');
    if (tripStr) {
      try { setPlannedTrip(JSON.parse(tripStr)); } catch (e) {}
    }
    const handleUpdate = () => {
      const ts = localStorage.getItem('planned_trip');
      if (ts) {
        try { setPlannedTrip(JSON.parse(ts)); } catch (e) {}
      }
    };
    window.addEventListener('trip_updated', handleUpdate);
    return () => window.removeEventListener('trip_updated', handleUpdate);
  }, []);`
);

// Remove the popular destinations list entirely, replacing it with the planned trip or empty
const destinationsSection = `<section>
          <div className="flex items-center justify-between mb-5">
            <h3 className="text-lg font-medium text-slate-200">Popular Destinations</h3>
            <button className="text-xs font-medium text-violet-400 hover:text-violet-300 transition-colors">View All</button>
          </div>
          <div className="grid grid-cols-4 gap-5">
            <DestinationCard 
              image="https://images.unsplash.com/photo-1477587458883-47145ed94245?q=80&w=400&auto=format&fit=crop"
              name="Jaipur, Rajasthan"
              price="₹25,000"
              days="4 Days"
            />
            <DestinationCard 
              image="https://images.unsplash.com/photo-1590050752117-238cb0fb12b1?q=80&w=400&auto=format&fit=crop"
              name="Udaipur, Rajasthan"
              price="₹35,000"
              days="5 Days"
            />
            <DestinationCard 
              image="https://images.unsplash.com/photo-1599661046289-e31897846e41?q=80&w=400&auto=format&fit=crop"
              name="Jodhpur, Rajasthan"
              price="₹28,000"
              days="3 Days"
            />
            <DestinationCard 
              image="https://images.unsplash.com/photo-1587595431973-160d0d94add1?q=80&w=400&auto=format&fit=crop"
              name="Jaisalmer, Rajasthan"
              price="₹32,000"
              days="4 Days"
            />
          </div>
        </section>`;

const emptyDestinationsSection = `<section>
          <div className="flex items-center justify-between mb-5">
            <h3 className="text-lg font-medium text-slate-200">Your Current Trip</h3>
          </div>
          {plannedTrip ? (
            <div className="grid grid-cols-1 gap-5">
              <div className="bg-[#110E18] border border-white/5 rounded-[24px] p-6 shadow-lg flex items-center justify-between">
                <div>
                  <h4 className="text-2xl font-bold text-white mb-2">{plannedTrip.origin} to {plannedTrip.destination}</h4>
                  <div className="text-slate-400 text-sm">
                    {plannedTrip.startDate} - {plannedTrip.endDate} • {plannedTrip.travelers} Travelers
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-violet-400 font-medium mb-1">{plannedTrip.travelStyle}</div>
                  <div className="text-slate-500 text-xs">{plannedTrip.transportTo}</div>
                </div>
              </div>
            </div>
          ) : (
            <div className="bg-[#1A1625] border border-white/5 rounded-[24px] p-10 text-center shadow-lg">
              <p className="text-slate-400 text-sm">No active trip planned. Head over to the AI Trip Planner!</p>
            </div>
          )}
        </section>`;

content = content.replace(destinationsSection, emptyDestinationsSection);

// Update Weather in Jaipur to be dynamic
const weatherSection = `<div className="relative z-10">
            <div className="flex items-center gap-2 mb-4 text-slate-300">
              <CloudRain size={18} className="text-violet-400" />
              <span className="text-sm font-medium">Weather in Jaipur</span>
            </div>
            <div className="flex items-center gap-5 mt-2">`;
            
const newWeatherSection = `<div className="relative z-10">
            <div className="flex items-center gap-2 mb-4 text-slate-300">
              <CloudRain size={18} className="text-violet-400" />
              <span className="text-sm font-medium">{plannedTrip ? \`Weather in \${plannedTrip.destination}\` : 'Weather'}</span>
            </div>
            <div className="flex items-center gap-5 mt-2">`;
content = content.replace(weatherSection, newWeatherSection);

// Replace Stats
const statsSection = `<div className="flex justify-between items-center px-2">
            <StatItem value="05" label="Trips Planned" />
            <div className="w-px h-10 bg-white/10" />
            <StatItem value="12" label="Places Visited" />
            <div className="w-px h-10 bg-white/10" />
            <StatItem value="32" label="Days Traveled" />
          </div>`;

const newStatsSection = `<div className="flex justify-between items-center px-2">
            <StatItem value={plannedTrip ? "1" : "0"} label="Trips Planned" />
            <div className="w-px h-10 bg-white/10" />
            <StatItem value={plannedTrip ? "1" : "0"} label="Places Visited" />
            <div className="w-px h-10 bg-white/10" />
            <StatItem value={plannedTrip ? "7" : "0"} label="Days Traveled" />
          </div>`;
content = content.replace(statsSection, newStatsSection);


fs.writeFileSync('src/pages/Dashboard.tsx', content);
