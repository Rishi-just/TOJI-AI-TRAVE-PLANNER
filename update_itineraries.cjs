const fs = require('fs');
let content = fs.readFileSync('src/pages/Itineraries.tsx', 'utf8');

// 1. Add Ticket to imports
content = content.replace(
  "import { Calendar, Plus, MapPin, Clock, DollarSign, CloudRain, Download, Eye, ShieldAlert, X, Check, Target, Compass } from 'lucide-react';",
  "import { Calendar, Plus, MapPin, Clock, DollarSign, CloudRain, Download, Eye, ShieldAlert, X, Check, Target, Compass, Ticket, Utensils } from 'lucide-react';"
);

// 2. Replace the days mapping
const daysRegex = /\{plannedTrip\.itinerary\?\.map\(\(day: any, i: number\) => \{[\s\S]*?\}\)\}/;
const newDaysRender = `{plannedTrip.itinerary?.map((day: any, i: number) => {
              const isSimulatedActive = Number(day.day) === simulatedDay;
              return (
                <div key={i} className="space-y-4 mb-12">
                  <h4 className="text-2xl font-semibold text-slate-900 mb-4">Day {day.day} - {plannedTrip.destination}</h4>
                  
                  {day.weatherRecommendation && (
                    <div className="bg-blue-50 border border-blue-100 rounded-xl p-4 flex items-start gap-3 text-blue-800 mb-6">
                      <CloudRain size={20} className="shrink-0 mt-0.5 text-blue-500" />
                      <p className="text-sm leading-relaxed">{day.weatherRecommendation}</p>
                    </div>
                  )}
                  
                  <div className="space-y-4">
                    {day.activities?.map((activity: any, j: number) => {
                      const actKey = \`day-\${day.day}-act-\${j}\`;
                      const isCompleted = !!completedActivities[actKey];
                      
                      const isFood = activity.type?.toLowerCase().includes('food') || activity.name.toLowerCase().includes('breakfast') || activity.name.toLowerCase().includes('lunch') || activity.name.toLowerCase().includes('dinner');
                      
                      return (
                        <div key={j} className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm relative transition-all">
                           <div className="text-xs text-slate-400 mb-3 uppercase tracking-wider">{activity.time}</div>
                           
                           <div className="flex items-start gap-4">
                             <div className="w-8 h-8 rounded-full bg-violet-600 flex items-center justify-center shrink-0 mt-1">
                                {isFood ? <Utensils size={14} className="text-white" /> : <Compass size={14} className="text-white" />}
                             </div>
                             
                             <div className="flex-1">
                               <h5 className="text-lg font-medium text-slate-900 mb-2">{activity.name}</h5>
                               <p className="text-slate-500 text-sm mb-4 leading-relaxed">{activity.description}</p>
                               
                               {!isFood && (
                                 <button className="inline-flex items-center gap-1.5 text-violet-400 text-sm font-semibold hover:text-violet-600 transition-colors">
                                   <Ticket size={16} /> Book a Tour
                                 </button>
                               )}
                             </div>
                           </div>
                           
                           {/* Complete Toggle Checkbox */}
                           <button
                              onClick={() => toggleActivity(actKey)}
                              className={\`absolute top-6 right-6 z-20 flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer \${
                                isCompleted
                                  ? 'bg-emerald-100 text-emerald-600'
                                  : 'bg-slate-100 hover:bg-slate-200 text-slate-500'
                              }\`}
                            >
                              <Check size={14} className={isCompleted ? 'stroke-[3]' : ''} />
                              <span>{isCompleted ? 'Secured' : 'Secure'}</span>
                            </button>
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })}`;

content = content.replace(daysRegex, newDaysRender);

// 3. Since we changed the itinerary part to have light text and background, we need to wrap the whole list container in a white background
// Currently the page is dark: `bg-[#110E18]` and `text-white`
// I'll update the container for the list to be light, or the whole page
// Wait, the prompt implies "like this use this as a refrence" which is just the list itself.
// Let's change the `space-y-12` container to have a white background, rounded corners, and padding.
content = content.replace(
  '<div className="space-y-12">',
  '<div className="space-y-12 bg-white rounded-3xl p-8 lg:p-12 shadow-xl border border-slate-200">'
);

fs.writeFileSync('src/pages/Itineraries.tsx', content);
