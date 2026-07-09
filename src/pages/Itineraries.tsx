import React from 'react';
import { Calendar, Plus, MapPin, Clock, DollarSign, CloudRain, Download, Eye, ShieldAlert, X, Check, Target, Compass, Ticket, Utensils } from 'lucide-react';
import Markdown from 'react-markdown';
import { formatCurrency } from '../utils/currency';
import { generateStructuredPDF } from '../utils/pdfGenerator';

const FAMOUS_ATTRACTIONS_IMAGES: Record<string, string> = {
  "pichola": "https://upload.wikimedia.org/wikipedia/commons/thumb/9/9f/Lake_Pichola_Udaipur_Rajasthan_India.jpg/960px-Lake_Pichola_Udaipur_Rajasthan_India.jpg",
  "jag mandir": "https://upload.wikimedia.org/wikipedia/commons/thumb/8/83/Jag_Mandir%2C_Udaipur.jpg/960px-Jag_Mandir%2C_Udaipur.jpg",
  "city palace": "https://upload.wikimedia.org/wikipedia/commons/thumb/6/69/Udaipur_City_Palace.jpg/960px-Udaipur_City_Palace.jpg",
  "ambrai": "https://upload.wikimedia.org/wikipedia/commons/thumb/4/4b/Ambrai_Ghat_Udaipur.jpg/960px-Ambrai_Ghat_Udaipur.jpg",
  "hathi pole": "https://upload.wikimedia.org/wikipedia/commons/thumb/2/25/Hathi_Pol%2C_Udaipur.jpg/960px-Hathi_Pol%2C_Udaipur.jpg",
  "bapu bazaar": "https://upload.wikimedia.org/wikipedia/commons/thumb/2/22/Bapu_Bazar%2C_Jaipur.jpg/960px-Bapu_Bazar%2C_Jaipur.jpg",
  "johari": "https://upload.wikimedia.org/wikipedia/commons/thumb/c/cd/Johari_Bazaar_Jaipur.jpg/960px-Johari_Bazaar_Jaipur.jpg",
  "amber": "https://upload.wikimedia.org/wikipedia/commons/thumb/f/f7/Jaipur_03-2016_02_Amber_Fort.jpg/960px-Jaipur_03-2016_02_Amber_Fort.jpg",
  "hawa mahal": "https://upload.wikimedia.org/wikipedia/commons/thumb/4/41/East_facade_Hawa_Mahal_Jaipur_from_ground_level_%28July_2022%29_-_img_01.jpg/960px-East_facade_Hawa_Mahal_Jaipur_from_ground_level_%28July_2022%29_-_img_01.jpg",
  "jal mahal": "https://upload.wikimedia.org/wikipedia/commons/thumb/5/52/Jal_Mahal_in_Man_Sagar_Lake.jpg/960px-Jal_Mahal_in_Man_Sagar_Lake.jpg",
  "mehrangarh": "https://upload.wikimedia.org/wikipedia/commons/thumb/9/99/Mehrangarh_Fort_sanhita.jpg/960px-Mehrangarh_Fort_sanhita.jpg",
  "jaisalmer": "https://upload.wikimedia.org/wikipedia/commons/thumb/4/47/Jaisalmer_forteresse.jpg/960px-Jaisalmer_forteresse.jpg",
  "taj mahal": "https://upload.wikimedia.org/wikipedia/commons/thumb/1/1d/Taj_Mahal_%28Edited%29.jpeg/960px-Taj_Mahal_%28Edited%29.jpeg",
  "agra": "https://upload.wikimedia.org/wikipedia/commons/thumb/1/1d/Taj_Mahal_%28Edited%29.jpeg/960px-Taj_Mahal_%28Edited%29.jpeg"
};

const ACTIVITY_THEME_IMAGES = [
  { keywords: ["boat", "cruise", "lake", "river", "sailing", "kayak", "gondola", "canal", "water", "sea", "ferry"], url: "https://upload.wikimedia.org/wikipedia/commons/thumb/9/9f/Lake_Pichola_Udaipur_Rajasthan_India.jpg/960px-Lake_Pichola_Udaipur_Rajasthan_India.jpg" },
  { keywords: ["palace", "fort", "castle", "monument", "heritage", "haveli", "mahal", "jal", "hawa", "amber", "city palace"], url: "https://upload.wikimedia.org/wikipedia/commons/thumb/f/f7/Jaipur_03-2016_02_Amber_Fort.jpg/960px-Jaipur_03-2016_02_Amber_Fort.jpg" },
  { keywords: ["market", "bazaar", "bazar", "shopping", "shop", "mall", "textiles", "spices", "boutique", "street market"], url: "https://upload.wikimedia.org/wikipedia/commons/thumb/c/cd/Johari_Bazaar_Jaipur.jpg/960px-Johari_Bazaar_Jaipur.jpg" },
  { keywords: ["restaurant", "food", "dining", "lunch", "dinner", "cafe", "dhaba", "thali", "eats", "barbecue", "grill", "rooftop dining", "bistro", "breakfast"], url: "https://upload.wikimedia.org/wikipedia/commons/thumb/9/99/Indian_thali.jpg/960px-Indian_thali.jpg" },
  { keywords: ["sunset", "sunrise", "viewpoint", "view", "ghat", "dusk", "dawn", "horizon"], url: "https://upload.wikimedia.org/wikipedia/commons/thumb/4/4b/Ambrai_Ghat_Udaipur.jpg/960px-Ambrai_Ghat_Udaipur.jpg" },
  { keywords: ["temple", "mandir", "mosque", "church", "synagogue", "spiritual", "shrine", "spirtual", "worship"], url: "https://upload.wikimedia.org/wikipedia/commons/thumb/5/53/Brihadeeswarar_Temple_Thanjavur.jpg/960px-Brihadeeswarar_Temple_Thanjavur.jpg" },
  { keywords: ["museum", "exhibition", "art", "gallery", "culture", "historical", "archive"], url: "https://upload.wikimedia.org/wikipedia/commons/thumb/a/ae/Victoria_Memorial%2C_Kolkata.jpg/960px-Victoria_Memorial%2C_Kolkata.jpg" },
  { keywords: ["nature", "garden", "park", "forest", "safari", "wildlife", "tiger", "sanctuary", "zoo", "national park", "jungle"], url: "https://upload.wikimedia.org/wikipedia/commons/thumb/7/7f/Ranthambore_National_Park.JPG/960px-Ranthambore_National_Park.JPG" },
  { keywords: ["trek", "hike", "hiking", "adventure", "climbing", "mountaineering", "camping"], url: "https://upload.wikimedia.org/wikipedia/commons/thumb/b/b2/Pangong_Tso_Pangong_Lake_15.jpg/960px-Pangong_Tso_Pangong_Lake_15.jpg" },
  { keywords: ["bar", "club", "nightlife", "pub", "lounge", "dj", "party", "cocktail", "beer"], url: "https://upload.wikimedia.org/wikipedia/commons/thumb/f/fc/BeachFun.jpg/960px-BeachFun.jpg" }
];

function getActivityImage(activity: any, destination: string): string {
  const nameLower = (activity.name || '').toLowerCase();
  
  // Override turtle fallback
  const isTurtle = activity.image && activity.image.includes('photo-1591025207163');
  if (activity.image && !isTurtle) {
    return activity.image;
  }

  // 1. Direct famous attraction match
  for (const [key, url] of Object.entries(FAMOUS_ATTRACTIONS_IMAGES)) {
    if (nameLower.includes(key)) {
      return url;
    }
  }

  // 2. Theme keyword match
  for (const theme of ACTIVITY_THEME_IMAGES) {
    if (theme.keywords.some(keyword => nameLower.includes(keyword))) {
      return theme.url;
    }
  }

  // 3. Fallback to destination image (safely using a real Udaipur image if destination is Udaipur)
  if (destination && destination.toLowerCase().includes('udaipur')) {
    return "https://upload.wikimedia.org/wikipedia/commons/thumb/6/69/Udaipur_City_Palace.jpg/960px-Udaipur_City_Palace.jpg";
  }

  return activity.image || "https://upload.wikimedia.org/wikipedia/commons/thumb/a/ae/Victoria_Memorial%2C_Kolkata.jpg/960px-Victoria_Memorial%2C_Kolkata.jpg";
}

export default function Itineraries() {
  const [plannedTrip, setPlannedTrip] = React.useState<any>(null);
  const [isModalOpen, setIsModalOpen] = React.useState(false);
  const [includeWeather, setIncludeWeather] = React.useState(true);
  const [includeBudget, setIncludeBudget] = React.useState(true);
  const [includePacking, setIncludePacking] = React.useState(true);

  // Journey Progress States
  const [completedActivities, setCompletedActivities] = React.useState<Record<string, boolean>>({});
  const [simulatedDay, setSimulatedDay] = React.useState<number>(1);

  const symbol = plannedTrip?.currencySymbol || '₹';
  const code = plannedTrip?.currencyCode || 'INR';

  // Parse local date safely without timezone offset shifts
  const parseLocalDate = (dateStr: string) => {
    if (!dateStr) return new Date();
    const [year, month, day] = dateStr.split('-').map(Number);
    return new Date(year, month - 1, day);
  };

  React.useEffect(() => {
    const tripStr = localStorage.getItem('planned_trip');
    if (tripStr) {
      try {
        const parsed = JSON.parse(tripStr);
        setPlannedTrip(parsed);

        // Load checked objectives for this destination
        const storedObjectives = localStorage.getItem(`completed_activities_${parsed.destination}`);
        if (storedObjectives) {
          setCompletedActivities(JSON.parse(storedObjectives));
        }

        // Calculate initial simulated day based on current date vs trip start/end
        if (parsed.startDate && parsed.endDate) {
          const today = new Date();
          today.setHours(0, 0, 0, 0);
          const start = parseLocalDate(parsed.startDate);
          const end = parseLocalDate(parsed.endDate);

          if (today < start) {
            setSimulatedDay(1);
          } else if (today > end) {
            setSimulatedDay(parsed.itinerary?.length || 1);
          } else {
            const diffTime = Math.abs(today.getTime() - start.getTime());
            const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1;
            setSimulatedDay(Math.min(diffDays, parsed.itinerary?.length || 1));
          }
        }
      } catch (e) {
        console.error('Error loading trip/progress data:', e);
      }
    }
  }, []);

  const handleOpenModal = () => {
    setIsModalOpen(true);
  };

  const handleGeneratePDF = () => {
    if (plannedTrip) {
      generateStructuredPDF(plannedTrip, {
        includeWeather,
        includeBudget,
        includePacking,
      });
      setIsModalOpen(false);
    }
  };

  const toggleActivity = (key: string) => {
    const updated = { ...completedActivities, [key]: !completedActivities[key] };
    setCompletedActivities(updated);
    if (plannedTrip) {
      localStorage.setItem(`completed_activities_${plannedTrip.destination}`, JSON.stringify(updated));
    }
  };

  // Safe variables for calculations
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const start = plannedTrip ? parseLocalDate(plannedTrip.startDate) : new Date();
  const end = plannedTrip ? parseLocalDate(plannedTrip.endDate) : new Date();

  const totalActivities = plannedTrip?.itinerary?.reduce((sum: number, d: any) => sum + (d.activities?.length || 0), 0) || 0;
  const completedCount = plannedTrip?.itinerary?.reduce((sum: number, d: any) => {
    return sum + (d.activities?.filter((act: any, idx: number) => completedActivities[`day-${d.day}-act-${idx}`])?.length || 0);
  }, 0) || 0;
  const activityProgress = totalActivities > 0 ? (completedCount / totalActivities) * 100 : 0;

  // Next up objective for active simulated day
  const activeDayObj = plannedTrip?.itinerary?.find((d: any) => Number(d.day) === simulatedDay);
  const nextObjective = activeDayObj?.activities?.find((act: any, idx: number) => {
    return !completedActivities[`day-${simulatedDay}-act-${idx}`];
  });

  return (
    <main className="flex-1 flex flex-col p-8 z-10 overflow-y-auto">
      <header className="mb-10 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-3xl font-bold text-white tracking-tight">Active Itineraries</h2>
          <p className="text-slate-400 text-sm mt-1">Your meticulously planned paths.</p>
        </div>
        {plannedTrip && (
          <button
            onClick={handleOpenModal}
            className="self-start sm:self-auto flex items-center gap-2 bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 text-white px-5 py-2.5 rounded-xl text-xs font-bold shadow-lg shadow-violet-500/20 transition-all border border-violet-400/20 cursor-pointer active:scale-95"
            id="download-pdf-btn"
          >
            <Download size={15} />
            <span>Download 10-Page Intel PDF</span>
          </button>
        )}
      </header>

      {plannedTrip ? (
        <div className="max-w-5xl space-y-8">
          <div className="bg-[#110E18] border border-white/5 rounded-[24px] p-8 shadow-lg mb-6 relative overflow-hidden">
            <div className="absolute right-0 top-0 h-full w-1/2 opacity-20 bg-cover bg-center [mask-image:linear-gradient(to_left,black,transparent)]" style={{ backgroundImage: `url(${plannedTrip.image || ''})` }}></div>
            <div className="relative z-10">
              <h3 className="text-3xl font-bold text-white mb-2">{plannedTrip.origin} to {plannedTrip.destination}</h3>
              <p className="text-violet-400 font-medium mb-6">{plannedTrip.startDate} - {plannedTrip.endDate}</p>
              
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                <div>
                  <span className="block text-slate-500 mb-1">Style</span>
                  <span className="text-white font-medium">{plannedTrip.travelStyle}</span>
                </div>
                <div>
                  <span className="block text-slate-500 mb-1">Budget</span>
                  <span className="text-white font-medium">{plannedTrip.currencySymbol}{plannedTrip.budget}</span>
                </div>
                <div>
                  <span className="block text-slate-500 mb-1">Travelers</span>
                  <span className="text-white font-medium">{plannedTrip.travelers}</span>
                </div>
                <div>
                  <span className="block text-slate-500 mb-1">Interests</span>
                  <span className="text-white font-medium">{plannedTrip.interests?.join(', ')}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Journey Progress Intelligence Dashboard */}
          <div className="bg-[#110E18] border border-white/5 rounded-[24px] p-6 sm:p-8 shadow-lg relative overflow-hidden" id="journey-progress-dashboard">
            <div className="absolute inset-0 bg-[radial-gradient(ellipse_80%_80%_at_50%_-20%,rgba(124,58,237,0.12),transparent)] pointer-events-none" />
            
            <div className="relative z-10 flex flex-col lg:flex-row gap-8 justify-between">
              
              {/* Left Panel: Circular Progress & Campaign Stats */}
              <div className="flex-1 flex flex-col sm:flex-row items-center gap-6 border-b lg:border-b-0 lg:border-r border-white/5 pb-6 lg:pb-0 lg:pr-8">
                {/* Radial progress ring */}
                <div className="relative w-28 h-28 shrink-0 flex items-center justify-center">
                  <svg className="w-full h-full transform -rotate-90">
                    <circle
                      cx="56"
                      cy="56"
                      r="48"
                      className="stroke-white/5"
                      strokeWidth="8"
                      fill="transparent"
                    />
                    <circle
                      cx="56"
                      cy="56"
                      r="48"
                      className="stroke-violet-500 transition-all duration-500"
                      strokeWidth="8"
                      fill="transparent"
                      strokeDasharray={301.6}
                      strokeDashoffset={301.6 - (301.6 * activityProgress) / 100}
                      strokeLinecap="round"
                    />
                  </svg>
                  <div className="absolute flex flex-col items-center justify-center">
                    <span className="text-2xl font-black text-white">{Math.round(activityProgress)}%</span>
                    <span className="text-[9px] text-slate-500 font-bold uppercase tracking-wider">Secured</span>
                  </div>
                </div>

                <div className="text-center sm:text-left flex-1 space-y-2">
                  <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-violet-500/10 border border-violet-500/20 text-violet-400 text-[10px] font-bold uppercase tracking-widest">
                    Campaign Status: {today < start ? 'Upcoming' : today > end ? 'Completed' : 'Active'}
                  </div>
                  <h4 className="text-xl font-bold text-white tracking-tight">Tactical Operations</h4>
                  <p className="text-slate-400 text-xs leading-relaxed">
                    {completedCount} of {totalActivities} critical objectives secured in {plannedTrip.destination}.
                  </p>
                </div>
              </div>

              {/* Center Panel: Chronometer / Simulation Slider */}
              <div className="flex-1 flex flex-col justify-center border-b lg:border-b-0 lg:border-r border-white/5 pb-6 lg:pb-0 lg:pr-8">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">Campaign Chronometer</span>
                  <span className="text-xs text-white font-semibold">Day {simulatedDay} of {plannedTrip.itinerary?.length}</span>
                </div>
                
                <div className="bg-white/5 border border-white/5 rounded-2xl p-4 space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <button 
                      disabled={simulatedDay <= 1}
                      onClick={() => setSimulatedDay(prev => Math.max(1, prev - 1))}
                      className="px-2.5 py-1 bg-white/5 hover:bg-white/10 text-white disabled:opacity-40 rounded-lg text-[10px] font-bold transition-all disabled:cursor-not-allowed cursor-pointer"
                    >
                      Prev Day
                    </button>
                    
                    <span className="text-[11px] text-violet-300 font-mono">Simulate Day {simulatedDay}</span>
                    
                    <button 
                      disabled={simulatedDay >= (plannedTrip.itinerary?.length || 1)}
                      onClick={() => setSimulatedDay(prev => Math.min(plannedTrip.itinerary?.length || 1, prev + 1))}
                      className="px-2.5 py-1 bg-white/5 hover:bg-white/10 text-white disabled:opacity-40 rounded-lg text-[10px] font-bold transition-all disabled:cursor-not-allowed cursor-pointer"
                    >
                      Next Day
                    </button>
                  </div>

                  <input 
                    type="range"
                    min="1"
                    max={plannedTrip.itinerary?.length || 1}
                    value={simulatedDay}
                    onChange={(e) => setSimulatedDay(Number(e.target.value))}
                    className="w-full accent-violet-500 bg-white/10 h-1.5 rounded-lg appearance-none cursor-pointer"
                  />

                  <div className="flex items-center justify-between text-[10px] text-slate-500">
                    <span>{plannedTrip.startDate}</span>
                    <span>{plannedTrip.endDate}</span>
                  </div>
                </div>
              </div>

              {/* Right Panel: Up Next / Active Objective */}
              <div className="flex-1 flex flex-col justify-center">
                <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider mb-2 block">Active Target Objective</span>
                {nextObjective ? (
                  <div className="bg-[#1A1625]/80 border border-violet-500/20 rounded-2xl p-4 flex items-start gap-3">
                    <div className="w-8 h-8 rounded-lg bg-violet-600/10 border border-violet-500/30 flex items-center justify-center text-violet-400 shrink-0 mt-0.5">
                      <Clock size={16} />
                    </div>
                    <div className="space-y-1">
                      <p className="text-xs font-bold text-white leading-tight">{nextObjective.name}</p>
                      <p className="text-[10px] text-slate-400 flex items-center gap-1">
                        <MapPin size={10} className="text-slate-500" />
                        {nextObjective.location}
                      </p>
                      <p className="text-[10px] text-violet-400 font-medium">Scheduled: {nextObjective.time}</p>
                    </div>
                  </div>
                ) : (
                  <div className="bg-emerald-500/5 border border-emerald-500/10 rounded-2xl p-4 text-center">
                    <p className="text-xs text-emerald-400 font-bold flex items-center justify-center gap-1.5">
                      <Check size={14} className="stroke-[3]" />
                      Day {simulatedDay} Completed
                    </p>
                    <p className="text-[10px] text-slate-400 mt-1">Move chronometer slider to next day or enjoy your rewards.</p>
                  </div>
                )}
              </div>

            </div>
          </div>

          <div className="space-y-8 bg-[#110E18]/60 border border-white/5 rounded-[32px] p-6 sm:p-10 shadow-xl backdrop-blur-md relative overflow-hidden" id="itineraries-list-section">
            <div className="absolute inset-0 bg-[radial-gradient(ellipse_60%_60%_at_50%_0%,rgba(124,58,237,0.05),transparent)] pointer-events-none" />
            {plannedTrip.itinerary?.map((day: any, i: number) => {
              const isSimulatedActive = Number(day.day) === simulatedDay;
              return (
                <div key={i} className="space-y-6 mb-12 relative z-10">
                  <div className="flex items-center gap-3.5 mb-6 border-b border-white/5 pb-4">
                    <div className="w-10 h-10 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 flex items-center justify-center text-white font-extrabold font-mono text-sm shadow-[0_0_15px_rgba(124,58,237,0.3)]">
                      D{day.day}
                    </div>
                    <div>
                      <h4 className="text-lg font-black tracking-wider text-white uppercase italic">
                        Day {day.day} - {plannedTrip.destination}
                      </h4>
                      <p className="text-[11px] text-violet-400 font-semibold tracking-widest uppercase">Target Day Operations</p>
                    </div>
                  </div>
                  
                  {day.weatherRecommendation && (
                    <div className="bg-blue-500/5 border border-blue-500/20 rounded-2xl p-4 flex items-start gap-3 text-blue-200 mb-6">
                      <CloudRain size={18} className="shrink-0 mt-0.5 text-blue-400" />
                      <p className="text-xs leading-relaxed font-medium">{day.weatherRecommendation}</p>
                    </div>
                  )}
                  
                  <div className="space-y-4">
                    {day.activities?.map((activity: any, j: number) => {
                      const actKey = `day-${day.day}-act-${j}`;
                      const isCompleted = !!completedActivities[actKey];
                      
                      const isFood = activity.type?.toLowerCase().includes('food') || activity.name.toLowerCase().includes('breakfast') || activity.name.toLowerCase().includes('lunch') || activity.name.toLowerCase().includes('dinner');
                      
                      return (
                        <div key={j} className={`bg-[#1A1625]/60 border ${isCompleted ? 'border-emerald-500/30 opacity-75' : 'border-white/5 hover:border-violet-500/30'} rounded-2xl p-5 sm:p-6 shadow-md relative transition-all duration-300`}>
                           <div className="text-[10px] font-mono font-bold text-violet-400/80 mb-3.5 tracking-wider flex items-center gap-1.5 uppercase">
                             <Clock size={12} />
                             {activity.time}
                           </div>
                           
                           <div className="flex items-start gap-4">
                             <div className={`w-10 h-10 rounded-xl ${isCompleted ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' : 'bg-violet-600/10 text-violet-400 border border-violet-500/20'} flex items-center justify-center shrink-0 mt-0.5`}>
                                {isFood ? <Utensils size={16} /> : <Compass size={16} />}
                             </div>
                             
                             <div className="flex-1 pr-24">
                               <h5 className={`text-base font-bold text-white mb-2 leading-snug tracking-tight ${isCompleted ? 'line-through text-slate-500' : ''}`}>
                                 {activity.name}
                               </h5>
                               <p className="text-slate-400 text-xs sm:text-sm mb-4 leading-relaxed max-w-2xl">{activity.description}</p>
                               
                               {!isFood && (
                                 <a 
                                   href={`https://www.viator.com/search/${encodeURIComponent(activity.name + ' ' + plannedTrip.destination)}?mcid=56757`}
                                   target="_blank"
                                   rel="noopener noreferrer"
                                   className="inline-flex items-center gap-1.5 text-violet-400 text-xs font-bold hover:text-violet-300 hover:bg-violet-500/10 transition-all border border-violet-500/20 hover:border-violet-500/40 bg-violet-500/5 px-3.5 py-2 rounded-xl cursor-pointer"
                                 >
                                   <Ticket size={14} /> Book a Tour
                                 </a>
                               )}
                             </div>
                           </div>
                           
                           {/* Complete Toggle Checkbox */}
                           <button
                              onClick={() => toggleActivity(actKey)}
                              className={`absolute top-5 sm:top-6 right-5 sm:right-6 z-20 flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-[11px] font-extrabold tracking-wider uppercase transition-all cursor-pointer backdrop-blur-md border ${
                                isCompleted
                                  ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400'
                                  : 'bg-white/5 hover:bg-white/10 border-white/10 text-slate-300 hover:text-white'
                              }`}
                            >
                              <Check size={13} className={isCompleted ? 'stroke-[3]' : ''} />
                              <span>{isCompleted ? 'Secured' : 'Secure'}</span>
                            </button>
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      ) : (
      <div className="flex-1 flex flex-col items-center justify-center max-w-3xl mx-auto w-full text-center mt-20">
        <div className="w-20 h-20 bg-white/5 rounded-full flex items-center justify-center mb-6 border border-white/10">
          <Calendar className="text-violet-400" size={32} />
        </div>
        <h3 className="text-2xl font-bold text-white mb-3">No Active Trips</h3>
        <p className="text-slate-400 mb-8 max-w-md">
          You haven't planned any trips yet. Start a new journey in the AI Trip Planner and let our elite AI strategist craft the perfect itinerary for you.
        </p>
        <button 
          onClick={() => {
            window.dispatchEvent(new CustomEvent('navigate', { detail: 'AI Trip Planner' }));
          }}
          className="flex items-center gap-2 bg-white text-black px-8 py-3.5 rounded-full font-bold hover:bg-slate-200 transition-colors"
        >
          <Plus size={18} />
          Create a Trip
        </button>
      </div>
    )}

    {/* Preview & Config Modal */}
    {isModalOpen && plannedTrip && (
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fade-in" id="preview-modal">
        <div className="bg-[#110E18] border border-white/10 rounded-[28px] max-w-xl w-full p-6 sm:p-8 shadow-2xl relative overflow-hidden flex flex-col max-h-[90vh]">
          {/* Glow Effect */}
          <div className="absolute top-0 left-1/4 right-1/4 h-px bg-gradient-to-r from-transparent via-violet-500 to-transparent opacity-50" />
          
          {/* Header */}
          <div className="flex items-center justify-between mb-6 shrink-0">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-violet-600/10 border border-violet-500/30 flex items-center justify-center text-violet-400">
                <Eye size={20} />
              </div>
              <div>
                <h3 className="text-xl font-bold text-white tracking-tight">PDF Intelligence Builder</h3>
                <p className="text-slate-400 text-xs">Configure sections before compiling the 10-page brief.</p>
              </div>
            </div>
            <button 
              onClick={() => setIsModalOpen(false)}
              className="text-slate-400 hover:text-white p-1.5 rounded-lg hover:bg-white/5 transition-colors cursor-pointer"
              id="close-modal-btn"
            >
              <X size={18} />
            </button>
          </div>

          {/* Content Scroll Area */}
          <div className="overflow-y-auto space-y-5 pr-1 flex-1 mb-6">
            {/* Destination Header */}
            <div className="bg-white/5 border border-white/5 rounded-xl p-4 flex items-center justify-between">
              <div>
                <span className="text-[10px] text-violet-400 font-bold uppercase tracking-widest">Active Target</span>
                <h4 className="text-sm font-semibold text-white">{plannedTrip.destination}</h4>
              </div>
              <div className="text-right">
                <span className="text-[10px] text-slate-500 font-bold uppercase tracking-widest">Format</span>
                <p className="text-xs text-white font-medium">Standard 10-Page A4 PDF</p>
              </div>
            </div>

            {/* Info Banner */}
            <div className="bg-violet-950/20 border border-violet-850/30 rounded-xl p-3.5 text-xs text-violet-200 flex items-start gap-3">
              <ShieldAlert size={16} className="text-violet-400 shrink-0 mt-0.5" />
              <p className="leading-relaxed">
                Unselected sections will be replaced with elegant, themed <strong>"OMITTED / CLASSIFIED"</strong> cover plates. The document structure will maintain a perfect 10-page count.
              </p>
            </div>

            {/* Toggles Container */}
            <div className="space-y-3.5">
              {/* Toggle 1: Weather */}
              <div 
                onClick={() => setIncludeWeather(!includeWeather)}
                className={`border rounded-2xl p-4 flex items-start justify-between gap-4 cursor-pointer transition-all ${
                  includeWeather 
                    ? 'bg-violet-600/5 border-violet-500/30 hover:border-violet-500/50' 
                    : 'bg-white/5 border-white/5 opacity-70 hover:opacity-100 hover:border-white/10'
                }`}
                id="toggle-weather-section"
              >
                <div className="flex items-start gap-3">
                  <div className={`w-9 h-9 rounded-lg flex items-center justify-center mt-0.5 ${
                    includeWeather ? 'bg-violet-500/20 text-violet-400' : 'bg-white/5 text-slate-400'
                  }`}>
                    <CloudRain size={18} />
                  </div>
                  <div className="flex-1">
                    <h5 className="text-sm font-bold text-white flex items-center gap-2">
                      Climate Profile
                      <span className="text-[10px] bg-blue-500/10 text-blue-400 px-1.5 py-0.5 rounded font-normal">Page 2</span>
                    </h5>
                    <p className="text-xs text-slate-400 mt-1">Include weather telemetry and recommended daily layers/outlooks.</p>
                  </div>
                </div>
                <div className="flex items-center pt-2">
                  <div className={`w-11 h-6 rounded-full transition-colors relative flex items-center px-1 shrink-0 ${
                    includeWeather ? 'bg-violet-600' : 'bg-slate-700'
                  }`}>
                    <div className={`w-4 h-4 rounded-full bg-white shadow-md transform transition-transform ${
                      includeWeather ? 'translate-x-5' : 'translate-x-0'
                    }`} />
                  </div>
                </div>
              </div>

              {/* Toggle 2: Budget */}
              <div 
                onClick={() => setIncludeBudget(!includeBudget)}
                className={`border rounded-2xl p-4 flex items-start justify-between gap-4 cursor-pointer transition-all ${
                  includeBudget 
                    ? 'bg-violet-600/5 border-violet-500/30 hover:border-violet-500/50' 
                    : 'bg-white/5 border-white/5 opacity-70 hover:opacity-100 hover:border-white/10'
                }`}
                id="toggle-budget-section"
              >
                <div className="flex items-start gap-3">
                  <div className={`w-9 h-9 rounded-lg flex items-center justify-center mt-0.5 ${
                    includeBudget ? 'bg-violet-500/20 text-violet-400' : 'bg-white/5 text-slate-400'
                  }`}>
                    <DollarSign size={18} />
                  </div>
                  <div className="flex-1">
                    <h5 className="text-sm font-bold text-white flex items-center gap-2">
                      Financial Blueprint
                      <span className="text-[10px] bg-emerald-500/10 text-emerald-400 px-1.5 py-0.5 rounded font-normal">Page 3</span>
                    </h5>
                    <p className="text-xs text-slate-400 mt-1">Detailed cost allocations, activity prices, and contingency funds.</p>
                  </div>
                </div>
                <div className="flex items-center pt-2">
                  <div className={`w-11 h-6 rounded-full transition-colors relative flex items-center px-1 shrink-0 ${
                    includeBudget ? 'bg-violet-600' : 'bg-slate-700'
                  }`}>
                    <div className={`w-4 h-4 rounded-full bg-white shadow-md transform transition-transform ${
                      includeBudget ? 'translate-x-5' : 'translate-x-0'
                    }`} />
                  </div>
                </div>
              </div>

              {/* Toggle 3: Packing */}
              <div 
                onClick={() => setIncludePacking(!includePacking)}
                className={`border rounded-2xl p-4 flex items-start justify-between gap-4 cursor-pointer transition-all ${
                  includePacking 
                    ? 'bg-violet-600/5 border-violet-500/30 hover:border-violet-500/50' 
                    : 'bg-white/5 border-white/5 opacity-70 hover:opacity-100 hover:border-white/10'
                }`}
                id="toggle-packing-section"
              >
                <div className="flex items-start gap-3">
                  <div className={`w-9 h-9 rounded-lg flex items-center justify-center mt-0.5 ${
                    includePacking ? 'bg-violet-500/20 text-violet-400' : 'bg-white/5 text-slate-400'
                  }`}>
                    <Calendar size={18} />
                  </div>
                  <div className="flex-1">
                    <h5 className="text-sm font-bold text-white flex items-center gap-2">
                      Tactical Packing Manifest
                      <span className="text-[10px] bg-amber-500/10 text-amber-400 px-1.5 py-0.5 rounded font-normal">Page 4</span>
                    </h5>
                    <p className="text-xs text-slate-400 mt-1">Comprehensive checklist of primary documents, gear, apparel, and hardware.</p>
                  </div>
                </div>
                <div className="flex items-center pt-2">
                  <div className={`w-11 h-6 rounded-full transition-colors relative flex items-center px-1 shrink-0 ${
                    includePacking ? 'bg-violet-600' : 'bg-slate-700'
                  }`}>
                    <div className={`w-4 h-4 rounded-full bg-white shadow-md transform transition-transform ${
                      includePacking ? 'translate-x-5' : 'translate-x-0'
                    }`} />
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Footer / Buttons */}
          <div className="flex items-center gap-3 border-t border-white/5 pt-5 mt-auto shrink-0">
            <button
              onClick={() => setIsModalOpen(false)}
              className="flex-1 px-4 py-3 bg-white/5 hover:bg-white/10 text-white rounded-xl text-xs font-bold transition-all border border-white/5 cursor-pointer active:scale-98"
              id="cancel-generation-btn"
            >
              Cancel
            </button>
            <button
              onClick={handleGeneratePDF}
              className="flex-[2] flex items-center justify-center gap-2 bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 text-white px-5 py-3 rounded-xl text-xs font-bold shadow-lg shadow-violet-500/20 transition-all border border-violet-400/20 cursor-pointer active:scale-95"
              id="confirm-generate-pdf-btn"
            >
              <Download size={15} />
              <span>Generate Strategic PDF</span>
            </button>
          </div>
        </div>
      </div>
    )}
    </main>
  );
}
