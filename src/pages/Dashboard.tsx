import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Sparkles, MapPin, Search, ChevronDown, Bell, Mic, Send, Heart, CalendarCheck, Briefcase, RefreshCcw, ArrowUpDown, CloudRain, Loader2, Plane, Sun, Cloud, CloudSnow, CloudLightning, CloudDrizzle, CloudFog, X, Trash2, MessageSquare, ShieldAlert, Check, TrendingUp, Bolt } from 'lucide-react';
import Markdown from 'react-markdown';
import { fetchWeatherForDestination, WeatherData } from '../utils/weather';
import { formatCurrency } from '../utils/currency';

function getDashboardWeatherIcon(code: number) {
  if (code === 0) return <Sun size={36} className="text-amber-400 drop-shadow-[0_4px_10px_rgba(252,211,77,0.3)] animate-pulse" />;
  if (code >= 1 && code <= 3) return <Cloud size={36} className="text-slate-300 drop-shadow-[0_4px_10px_rgba(203,213,225,0.3)]" />;
  if (code === 45 || code === 48) return <CloudFog size={36} className="text-slate-400 drop-shadow-[0_4px_10px_rgba(148,163,184,0.3)]" />;
  if (code === 51 || code === 53 || code === 55 || code === 56 || code === 57) return <CloudDrizzle size={36} className="text-blue-300 drop-shadow-[0_4px_10px_rgba(147,197,253,0.3)]" />;
  if (code === 61 || code === 63 || code === 65 || code === 66 || code === 67 || (code >= 80 && code <= 82)) return <CloudRain size={36} className="text-blue-400 drop-shadow-[0_4px_10px_rgba(96,165,250,0.3)]" />;
  if (code === 71 || code === 73 || code === 75 || code === 77 || code === 85 || code === 86) return <CloudSnow size={36} className="text-sky-200 drop-shadow-[0_4px_10px_rgba(186,230,253,0.3)]" />;
  if (code === 95 || code === 96 || code === 99) return <CloudLightning size={36} className="text-violet-400 drop-shadow-[0_4px_10px_rgba(167,139,250,0.3)]" />;
  return <Sun size={36} className="text-amber-400 animate-pulse" />;
}

function getWeatherAlert(weather: WeatherData) {
  const code = weather.weatherCode;
  const temp = weather.temperature;
  
  if (code === 95 || code === 96 || code === 99) {
    return {
      title: "Severe Weather: Thunderstorm",
      message: "Severe electrical storms detected. Seek indoor shelters and expect disruption to flight, transit, and outdoor objectives.",
      severity: "high" as const,
    };
  }
  if (code === 61 || code === 63 || code === 65 || (code >= 80 && code <= 82)) {
    return {
      title: "Weather Advisory: Rain",
      message: "Active rain is forecast. Pack an umbrella, wear waterproof layers, and expect minor slippery roads/trails.",
      severity: "medium" as const,
    };
  }
  if (code === 71 || code === 73 || code === 75 || code === 77 || code === 85 || code === 86) {
    return {
      title: "Winter Warning: Snowfall",
      message: "Significant snow accumulations or freezing drizzle expected. Ensure warm insulated coats and boots are prepared.",
      severity: "high" as const,
    };
  }
  if (code === 45 || code === 48) {
    return {
      title: "Visibility Warning: Heavy Fog",
      message: "Thick fog is severely reducing visibility. Exercise extra caution during transit and expect delayed tours.",
      severity: "medium" as const,
    };
  }
  if (temp >= 35) {
    return {
      title: "Heat Advisory: Extreme Heat",
      message: `Temperatures are reaching ${temp}°C. Avoid direct sun during peak hours, apply high SPF sunscreen, and carry abundant water.`,
      severity: "medium" as const,
    };
  }
  if (temp <= 4) {
    return {
      title: "Cold Advisory: Freezing Temp",
      message: `Temperatures dropping to ${temp}°C. Layer up with thermal garments, gloves, and headwear before venturing outside.`,
      severity: "medium" as const,
    };
  }
  return {
    title: "Tactical Conditions: Favorable",
    message: "No adverse meteorological alerts. Conditions are standard and favorable for all scheduled travel maneuvers.",
    severity: "low" as const,
  };
}

export default function Dashboard() {
  const [plannedTrip, setPlannedTrip] = useState<any>(null);
  const [weather, setWeather] = useState<WeatherData | null>(null);
  const [weatherLoading, setWeatherLoading] = useState(false);

  // States for aggregating metrics
  const [expenses, setExpenses] = useState<any[]>([]);
  const [completedActivities, setCompletedActivities] = useState<Record<string, boolean>>({});
  const [totalBudget, setTotalBudget] = useState<number>(0);

  // AI Assistant Drawer State
  const [isAssistantOpen, setIsAssistantOpen] = useState(false);
  const [lowLatency, setLowLatency] = useState(true);
  const [assistantMessages, setAssistantMessages] = useState<Array<{ sender: 'user' | 'assistant', text: string }>>([
    {
      sender: 'assistant',
      text: "Hey there! I am Toji's AI Assistant. Ready to conquer your next adventure? Ask me for itineraries, travel hacks, packing lists, or local spots!"
    }
  ]);
  const [assistantInput, setAssistantInput] = useState('');
  const [isAssistantTyping, setIsAssistantTyping] = useState(false);

  const handleSendAssistantMessage = async (messageText?: string) => {
    const textToSend = messageText || assistantInput;
    if (!textToSend.trim()) return;

    const userMsg = textToSend.trim();
    const updatedMessages = [...assistantMessages, { sender: 'user' as const, text: userMsg }];
    setAssistantMessages(updatedMessages);
    if (!messageText) setAssistantInput('');
    setIsAssistantTyping(true);

    try {
      const response = await fetch('/api/chat/general', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          messages: updatedMessages.map(m => ({ sender: m.sender, text: m.text })),
          lowLatency
        })
      });
      const data = await response.json();
      if (data.success && data.reply) {
        setAssistantMessages([...updatedMessages, { sender: 'assistant', text: data.reply }]);
      } else {
        setAssistantMessages([...updatedMessages, { sender: 'assistant', text: "Sorry, I had trouble thinking of a reply. Could you try asking again?" }]);
      }
    } catch (err) {
      console.error("General chat error:", err);
      setAssistantMessages([...updatedMessages, { sender: 'assistant', text: "Connection error. Please check your network and try again." }]);
    } finally {
      setIsAssistantTyping(false);
    }
  };

  React.useEffect(() => {
    const fetchWeather = async (dest: string) => {
      setWeatherLoading(true);
      try {
        const data = await fetchWeatherForDestination(dest);
        setWeather(data);
      } catch (e) {
        console.error("Error loading weather on dashboard:", e);
      }
      setWeatherLoading(false);
    };

    const loadLocalData = (parsed: any) => {
      if (parsed.destination) {
        const expStr = localStorage.getItem('budget_expenses');
        if (expStr) {
          try { setExpenses(JSON.parse(expStr)); } catch (e) {}
        } else {
          setExpenses([]);
        }
        
        const budgetStr = localStorage.getItem('budget_total');
        if (budgetStr) {
          setTotalBudget(parseFloat(budgetStr));
        } else {
          setTotalBudget(0);
        }
        
        const compStr = localStorage.getItem(`completed_objectives_${parsed.destination}`);
        if (compStr) {
          try { setCompletedActivities(JSON.parse(compStr)); } catch (e) {}
        } else {
          setCompletedActivities({});
        }
      }
    };

    const tripStr = localStorage.getItem('planned_trip');
    if (tripStr) {
      try { 
        const parsed = JSON.parse(tripStr);
        setPlannedTrip(parsed); 
        loadLocalData(parsed);
        if (parsed.destination) {
          fetchWeather(parsed.destination);
        }
      } catch (e) {}
    }
    const handleUpdate = () => {
      const ts = localStorage.getItem('planned_trip');
      if (ts) {
        try { 
          const parsed = JSON.parse(ts);
          setPlannedTrip(parsed); 
          loadLocalData(parsed);
          if (parsed.destination) {
            fetchWeather(parsed.destination);
          }
        } catch (e) {}
      }
    };
    window.addEventListener('trip_updated', handleUpdate);
    return () => window.removeEventListener('trip_updated', handleUpdate);
  }, []);
  return (
    <>
      <main className="flex-1 flex flex-col p-8 z-10 overflow-y-auto">
        {/* Top Header */}
        <header className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-4 flex-1">
            <button className="w-11 h-11 rounded-xl bg-[#13141F] border border-white/5 flex items-center justify-center text-slate-400 hover:text-white transition-colors">
              <Plane size={18} />
            </button>
            <div className="relative max-w-xl w-full flex items-center bg-[#13141F] border border-white/5 rounded-xl h-11">
              <Search className="absolute left-4 text-slate-500" size={16} />
              <input 
                type="text" 
                placeholder="Where do you want to go?" 
                className="w-full bg-transparent border-none h-full pl-11 pr-24 text-sm text-slate-200 focus:outline-none placeholder:text-slate-600"
              />
              <div className="absolute right-4 flex items-center gap-1.5 text-xs font-medium text-slate-400 cursor-pointer hover:text-white border-l border-white/10 pl-4 h-6">
                Explore <ChevronDown size={14} />
              </div>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <button 
              onClick={() => setIsAssistantOpen(true)}
              className="flex items-center gap-2 bg-[#2D1B4E]/80 hover:bg-[#2D1B4E] border border-violet-500/30 text-violet-300 px-5 py-2.5 rounded-xl text-sm font-medium transition-colors shadow-[0_0_15px_rgba(124,58,237,0.15)]"
            >
              <div className="flex items-center gap-0.5">
                <div className="w-[2px] h-3 bg-violet-400 rounded-full animate-pulse" />
                <div className="w-[2px] h-4 bg-violet-400 rounded-full animate-pulse delay-75" />
                <div className="w-[2px] h-2 bg-violet-400 rounded-full animate-pulse delay-150" />
              </div>
              AI Assistant
            </button>
            <button className="w-11 h-11 rounded-xl border border-white/5 bg-[#13141F] flex items-center justify-center text-slate-400 hover:text-white transition-colors relative">
              <Bell size={18} />
            </button>
            <img src="/toji-bg.png" alt="User" className="w-11 h-11 rounded-xl border border-violet-500/30 object-cover cursor-pointer hover:border-violet-500 transition-colors" />
          </div>
        </header>

        {/* Hero Section */}
        <section className="relative w-full rounded-[32px] bg-gradient-to-br from-[#1A1625] to-[#0F0C16] border border-white/5 overflow-hidden mb-8 min-h-[360px] flex flex-col justify-between p-10 shadow-2xl">
          <div className="absolute inset-0 z-0 pointer-events-none">
            <img src="https://upload.wikimedia.org/wikipedia/commons/thumb/9/9f/Lake_Pichola_Udaipur_Rajasthan_India.jpg/960px-Lake_Pichola_Udaipur_Rajasthan_India.jpg" alt="Background" className="w-full h-full object-cover opacity-[0.03] mix-blend-overlay" />
            <div className="absolute inset-0 bg-gradient-to-r from-[#0F0C16] via-[#0F0C16]/80 to-transparent" />
            
            {/* Japanese Text Background Overlay */}
            <div className="absolute right-10 top-0 h-full flex flex-col justify-center opacity-10">
              <h1 className="text-8xl font-black text-violet-500" style={{ writingMode: 'vertical-rl', textOrientation: 'upright' }}>
                天
              </h1>
            </div>

            {/* Anime Character Background */}
            <div className="absolute right-[-5%] top-0 h-[100%] w-[80%] bg-[url('/toji-bg.png')] bg-cover bg-[center_15%] mix-blend-lighten opacity-100 [mask-image:linear-gradient(to_left,black_60%,transparent)]" />
            <div className="absolute right-0 top-0 h-full w-1/2 bg-gradient-to-l from-violet-900/10 to-transparent pointer-events-none" />
          </div>

          <div className="relative z-10 max-w-xl flex-1 flex flex-col justify-center">
            <p className="text-[#6B4E90] text-sm font-medium mb-4">Plan smarter. Travel better.</p>
            <h2 className="text-[52px] leading-[1.1] font-bold text-white mb-1 tracking-tight">Your Journey,</h2>
            <h2 className="text-[52px] leading-[1.1] font-bold text-[#8b5cf6] mb-6 tracking-tight drop-shadow-[0_0_15px_rgba(139,92,246,0.3)]">My Rules.</h2>
            <p className="text-slate-400 text-sm mb-8 max-w-xs leading-relaxed">
              I'll plan the perfect trip.<br />
              You just enjoy the world.
            </p>
            <div>
              <button onClick={() => window.dispatchEvent(new CustomEvent('navigate', { detail: 'AI Trip Planner' }))} className="flex items-center gap-2 bg-gradient-to-r from-[#4C248A] to-[#2D1B4E] hover:from-[#5b2bae] hover:to-[#382260] text-violet-100 px-6 py-3 rounded-xl font-medium transition-all shadow-[0_0_20px_rgba(124,58,237,0.2)] border border-violet-500/30">
                <Sparkles size={18} className="text-violet-300" />
                Start Planning
              </button>
            </div>
          </div>
        </section>

        {/* Popular Destinations */}
        <section>
          <div className="flex items-center justify-between mb-5">
            <h3 className="text-lg font-medium text-slate-200">Your Current Trip</h3>
          </div>
          {plannedTrip ? (() => {
            const totalSpent = expenses.reduce((acc, exp) => acc + exp.amount, 0);
            const totalActivities = plannedTrip.itinerary?.reduce((sum: number, d: any) => sum + (d.objectives?.length || 0), 0) || 0;
            const completedCount = plannedTrip.itinerary?.reduce((sum: number, d: any) => {
              return sum + (d.objectives?.filter((act: any, idx: number) => {
                const key = `day-${d.day}-act-${idx}`;
                return !!completedActivities[key];
              })?.length || 0);
            }, 0) || 0;
            const progressPercent = totalActivities > 0 ? Math.round((completedCount / totalActivities) * 100) : 0;

            return (
              <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
                
                {/* Trip Identity Card */}
                <div className="bg-gradient-to-br from-[#110E18] to-[#161220] border border-white/5 rounded-[28px] p-8 shadow-xl flex flex-col justify-between min-h-[260px]">
                  <div>
                    <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-violet-500/10 border border-violet-500/20 text-violet-400 text-[9px] font-bold uppercase tracking-widest mb-4">
                      Active Deployment
                    </div>
                    <h4 className="text-2xl font-bold text-white mb-2 leading-tight">
                      {plannedTrip.origin} <span className="text-slate-500 text-sm">→</span> {plannedTrip.destination}
                    </h4>
                    <p className="text-slate-400 text-xs mt-3 bg-white/5 px-2.5 py-1.5 rounded-lg w-fit font-medium">
                      {plannedTrip.startDate} - {plannedTrip.endDate} • {plannedTrip.travelers} Travelers
                    </p>
                  </div>
                  <div className="mt-6 flex items-center justify-between border-t border-white/5 pt-4">
                    <div className="text-left">
                      <p className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">Travel Style</p>
                      <p className="text-xs text-violet-300 font-semibold mt-0.5">{plannedTrip.travelStyle}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">Transport</p>
                      <p className="text-xs text-slate-300 font-semibold mt-0.5">{plannedTrip.transportTo}</p>
                    </div>
                  </div>
                </div>

                {/* Resource & Objective Telemetry Card (Trip Summary & Telemetry Widget) */}
                <motion.div 
                  initial={{ opacity: 0, y: 24 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6, ease: "easeOut" }}
                  className="bg-[#110E18] border border-white/5 rounded-[28px] p-8 shadow-xl flex flex-col justify-between min-h-[260px]" 
                  id="trip-summary-widget"
                >
                  <div>
                    <h5 className="text-sm font-semibold text-slate-200 mb-5 flex items-center gap-2">
                      <div className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                      Trip Summary & Telemetry
                    </h5>
                    
                    {/* Budget Spent */}
                    <div className="space-y-2 mb-5">
                      <div className="flex justify-between text-xs">
                        <span className="text-slate-400 flex items-center gap-1">
                          <TrendingUp size={12} className="text-emerald-400" />
                          Total Budget Used
                        </span>
                        <span className="text-emerald-400 font-bold text-sm">
                          {formatCurrency(totalSpent, plannedTrip.currencySymbol || '₹', plannedTrip.currencyCode || 'INR')}
                        </span>
                      </div>
                      <div className="w-full bg-white/5 h-2 rounded-full overflow-hidden relative">
                        <motion.div 
                          initial={{ width: 0 }}
                          animate={{ width: `${Math.min(100, totalBudget > 0 ? (totalSpent / totalBudget) * 100 : 0)}%` }}
                          transition={{ duration: 1.2, ease: "easeOut", delay: 0.2 }}
                          className="bg-emerald-500 h-full rounded-full"
                        />
                      </div>
                      <div className="flex justify-between text-[10px] text-slate-500">
                        <span>Spent: {totalBudget > 0 ? Math.round((totalSpent / totalBudget) * 100) : 0}%</span>
                        <span>Total: {formatCurrency(totalBudget, plannedTrip.currencySymbol || '₹', plannedTrip.currencyCode || 'INR')}</span>
                      </div>
                    </div>

                    {/* Objective Check Progress */}
                    <div className="space-y-2">
                      <div className="flex justify-between text-xs">
                        <span className="text-slate-400 flex items-center gap-1">
                          <Check size={12} className="text-violet-400" />
                          Progress Percentage
                        </span>
                        <span className="text-violet-400 font-bold text-sm">{progressPercent}%</span>
                      </div>
                      <div className="w-full bg-white/5 h-2 rounded-full overflow-hidden relative">
                        <motion.div 
                          initial={{ width: 0 }}
                          animate={{ width: `${progressPercent}%` }}
                          transition={{ duration: 1.2, ease: "easeOut", delay: 0.4 }}
                          className="bg-violet-500 h-full rounded-full"
                        />
                      </div>
                      <div className="flex justify-between text-[10px] text-slate-500">
                        <span>Secured: {completedCount} objectives</span>
                        <span>Total: {totalActivities}</span>
                      </div>
                    </div>

                  </div>
                </motion.div>

                {/* Meteorological Advisories Card */}
                <div className="bg-[#110E18] border border-white/5 rounded-[28px] p-8 shadow-xl flex flex-col justify-between min-h-[260px]">
                  <div>
                    <h5 className="text-sm font-semibold text-slate-200 mb-5 flex items-center gap-2">
                      <div className="w-1.5 h-1.5 rounded-full bg-blue-400 animate-pulse" />
                      Meteorological Advisories
                    </h5>

                    {weatherLoading ? (
                      <div className="flex flex-col items-center justify-center py-6 gap-2 text-slate-400 text-xs">
                        <Loader2 className="w-5 h-5 text-violet-400 animate-spin" />
                        <span>Syncing tactical meteorology...</span>
                      </div>
                    ) : !weather ? (
                      <div className="text-slate-500 text-xs py-6 text-center">
                        Weather advisory channels unavailable. Stream is waiting for live meteorological sync.
                      </div>
                    ) : (() => {
                      const alert = getWeatherAlert(weather);
                      return (
                        <div className="space-y-4">
                          <div className={`p-3.5 rounded-xl border ${
                            alert.severity === 'high' 
                              ? 'bg-rose-500/10 border-rose-500/30 text-rose-300' 
                              : alert.severity === 'medium'
                              ? 'bg-amber-500/10 border-amber-500/30 text-amber-300'
                              : 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300'
                          }`}>
                            <div className="flex items-start gap-2.5">
                              <ShieldAlert size={16} className={`shrink-0 mt-0.5 ${
                                alert.severity === 'high' 
                                  ? 'text-rose-400' 
                                  : alert.severity === 'medium'
                                  ? 'text-amber-400'
                                  : 'text-emerald-400'
                              }`} />
                              <div>
                                <p className="text-xs font-bold leading-tight">{alert.title}</p>
                                <p className="text-[10px] text-slate-400 mt-1.5 leading-normal">
                                  {alert.message}
                                </p>
                              </div>
                            </div>
                          </div>
                          <div className="flex items-center gap-2 text-[10px] text-slate-500">
                            <span className="bg-white/5 px-2 py-0.5 rounded text-white font-medium">{weather.temperature}°C</span>
                            <span>Humidity: {weather.humidity}%</span>
                            <span>Chance of Rain: {weather.rainChance}%</span>
                          </div>
                        </div>
                      );
                    })()}
                  </div>
                </div>

              </div>
            );
          })() : (
            <div className="bg-[#1A1625] border border-white/5 rounded-[24px] p-10 text-center shadow-lg">
              <p className="text-slate-400 text-sm">No active trip planned. Head over to the AI Trip Planner!</p>
            </div>
          )}
        </section>
      </main>

      {/* RIGHT SIDEBAR */}
      <aside className="w-[340px] p-8 flex flex-col gap-6 overflow-y-auto shrink-0 z-10 relative">
        {/* Separator line with gradient */}
        <div className="absolute left-0 top-8 bottom-8 w-px bg-gradient-to-b from-transparent via-white/10 to-transparent" />

        {/* Reminder Card */}
        <div className="relative rounded-[24px] bg-gradient-to-br from-[#1A1625] to-[#13101C] border border-white/5 p-6 overflow-hidden shadow-lg h-[180px] flex flex-col justify-between">
          <div className="absolute right-[-10%] bottom-0 w-[60%] h-[120%] bg-[url('/toji-bg.png')] bg-cover bg-center mix-blend-screen opacity-30 [mask-image:linear-gradient(to_left,black,transparent)] grayscale sepia-[.2] hue-rotate-[240deg] pointer-events-none" />
          <div className="relative z-10">
            <div className="flex items-center gap-2 mb-6 text-violet-400">
              <CalendarCheck size={18} />
              <span className="text-sm font-medium">Toji's Reminder</span>
            </div>
            <p className="text-xs text-slate-400 leading-relaxed max-w-[180px]">
              "Don't overthink it.<br />Just pack your bag and go."
            </p>
          </div>
        </div>

        {/* Trip at a Glance */}
        <div className="rounded-[24px] bg-[#110E18] border border-white/5 p-6 shadow-lg">
          <div className="flex items-center gap-2 mb-6 text-slate-300">
            <Briefcase size={18} className="text-violet-400" />
            <span className="text-sm font-medium">Trip at a Glance</span>
          </div>
          <div className="flex justify-between items-center px-2">
            <StatItem value={plannedTrip ? "1" : "0"} label="Trips Planned" />
            <div className="w-px h-10 bg-white/10" />
            <StatItem value={plannedTrip ? "1" : "0"} label="Places Visited" />
            <div className="w-px h-10 bg-white/10" />
            <StatItem value={plannedTrip ? "7" : "0"} label="Days Traveled" />
          </div>
        </div>

        {/* Weather Card */}
        <div className="relative rounded-[24px] bg-[#110E18] border border-white/5 p-6 overflow-hidden min-h-[160px] shadow-lg">
          <div className="absolute right-[-10%] bottom-[-10%] w-[60%] h-[120%] bg-[url('/toji-bg.png')] bg-cover bg-center mix-blend-screen opacity-20 [mask-image:linear-gradient(to_left,black,transparent)] grayscale sepia-[.2] hue-rotate-[240deg] pointer-events-none" />
          <div className="relative z-10">
            <div className="flex items-center gap-2 mb-4 text-slate-300">
              <CloudRain size={18} className="text-violet-400" />
              <span className="text-sm font-medium">{plannedTrip ? `Weather in ${plannedTrip.destination}` : 'Weather'}</span>
            </div>
            
            {!plannedTrip ? (
              <div className="flex items-center gap-5 mt-2">
                <div className="w-14 h-14 flex items-center justify-center">
                  <Sun size={36} className="text-amber-400 animate-pulse" />
                </div>
                <div>
                  <p className="text-sm text-slate-400">Plan a trip to view weather</p>
                </div>
              </div>
            ) : weatherLoading ? (
              <div className="flex items-center gap-5 mt-4">
                <Loader2 className="w-6 h-6 text-violet-400 animate-spin" />
                <span className="text-xs text-slate-400">Loading live forecast...</span>
              </div>
            ) : !weather ? (
              <div className="flex items-center gap-5 mt-2">
                <div className="w-14 h-14 flex items-center justify-center">
                  <Cloud size={36} className="text-slate-500" />
                </div>
                <div>
                  <p className="text-xs text-slate-400">Weather data unavailable</p>
                </div>
              </div>
            ) : (
              <div className="flex items-center gap-5 mt-2">
                <div className="w-14 h-14 flex items-center justify-center">
                  {getDashboardWeatherIcon(weather.weatherCode)}
                </div>
                <div>
                  <div className="text-3xl font-light text-white mb-1 tracking-tight">{weather.temperature}°C</div>
                  <div className="text-xs text-slate-300 font-medium">{weather.description}</div>
                  <div className="text-[10px] text-slate-500 mt-1">H: {weather.tempMax}°C &nbsp; L: {weather.tempMin}°C</div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Currency Converter */}
        <div className="rounded-[24px] bg-[#110E18] border border-white/5 p-6 shadow-lg">
          <div className="flex items-center gap-2 mb-6 text-slate-300">
            <RefreshCcw size={18} className="text-violet-400" />
            <span className="text-sm font-medium">Currency Converter</span>
          </div>
          
          <div className="space-y-2">
            <div className="flex items-center justify-between bg-[#08070B] border border-white/5 rounded-xl px-4 py-3.5">
              <span className="text-[11px] text-slate-400 font-medium">INR - Indian Rupee</span>
              <span className="text-sm text-slate-200 font-medium">1,00,000</span>
            </div>
            <div className="flex justify-center -my-3.5 relative z-10">
              <div className="w-7 h-7 rounded-full bg-[#1A1625] border border-white/10 flex items-center justify-center text-slate-400 shadow-md">
                <ArrowUpDown size={12} />
              </div>
            </div>
            <div className="flex items-center justify-between bg-[#08070B] border border-white/5 rounded-xl px-4 py-3.5">
              <span className="text-[11px] text-slate-400 font-medium">JPY - Japanese Yen</span>
              <span className="text-sm text-slate-200 font-medium">175,320</span>
            </div>
          </div>
        </div>

      </aside>

      {/* AI Assistant Slide-out Drawer */}
      {isAssistantOpen && (
        <div className="fixed inset-0 z-50 overflow-hidden flex justify-end">
          {/* Backdrop */}
          <div 
            className="absolute inset-0 bg-black/60 backdrop-blur-sm transition-opacity duration-300"
            onClick={() => setIsAssistantOpen(false)}
          />
          
          {/* Drawer Panel */}
          <div className="relative w-full max-w-md h-full bg-[#110E18] border-l border-white/10 shadow-2xl flex flex-col z-10 animate-in slide-in-from-right duration-300">
            {/* Background artwork */}
            <div className="absolute right-[-10%] top-0 h-[100%] w-[80%] bg-[url('/toji-bg.png')] bg-cover bg-[center_15%] mix-blend-lighten opacity-5 pointer-events-none [mask-image:linear-gradient(to_left,black_60%,transparent)]" />
            
            {/* Header */}
            <div className="flex items-center justify-between p-6 border-b border-white/5 relative z-10 bg-[#161220]">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-violet-600/20 border border-violet-500/30 flex items-center justify-center text-violet-400">
                  <MessageSquare size={20} />
                </div>
                <div>
                  <h3 className="text-base font-bold text-white tracking-tight flex items-center gap-1.5">
                    Toji's Travel Co-Pilot
                  </h3>
                  <p className="text-[10px] text-slate-400 tracking-wider uppercase font-semibold">AI Assistant</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button 
                  type="button"
                  onClick={() => setAssistantMessages([
                    {
                      sender: 'assistant',
                      text: "Hey there! I am Toji's AI Assistant. Ready to conquer your next adventure? Ask me for itineraries, travel hacks, packing lists, or local spots!"
                    }
                  ])}
                  title="Clear Chat"
                  className="w-8 h-8 rounded-lg bg-white/5 hover:bg-rose-500/10 text-slate-400 hover:text-rose-400 flex items-center justify-center transition-colors"
                >
                  <Trash2 size={15} />
                </button>
                <button 
                  type="button"
                  onClick={() => setIsAssistantOpen(false)}
                  className="w-8 h-8 rounded-lg bg-white/5 hover:bg-white/10 text-slate-400 hover:text-white flex items-center justify-center transition-colors"
                >
                  <X size={16} />
                </button>
              </div>
            </div>

            {/* Low-Latency Mode Toggle */}
            <div className="px-6 py-2.5 bg-[#181424] border-b border-white/5 flex items-center justify-between z-10 relative">
              <span className="text-xs text-slate-300 flex items-center gap-2 font-medium">
                <Bolt size={14} className={lowLatency ? "text-amber-400 animate-pulse animate-duration-1000" : "text-slate-500"} />
                Fast Mode (gemini-3.1-flash-lite)
              </span>
              <button
                type="button"
                onClick={() => setLowLatency(!lowLatency)}
                className={`relative inline-flex h-5 w-9 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${lowLatency ? 'bg-amber-500' : 'bg-slate-700'}`}
              >
                <span className={`pointer-events-none inline-block h-4 w-4 transform rounded-full bg-[#110E18] shadow ring-0 transition duration-200 ease-in-out ${lowLatency ? 'translate-x-4' : 'translate-x-0'}`} />
              </button>
            </div>

            {/* Chat Messages */}
            <div className="flex-1 overflow-y-auto p-6 space-y-4 relative z-10">
              {assistantMessages.map((msg, idx) => (
                <div key={idx} className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
                  <div className={`max-w-[85%] p-4 rounded-2xl text-sm leading-relaxed shadow-lg ${
                    msg.sender === 'user' 
                      ? 'bg-gradient-to-r from-[#4C248A] to-[#2D1B4E] text-slate-100 rounded-br-none border border-violet-500/30' 
                      : 'bg-[#1A1625]/95 backdrop-blur-md text-slate-200 border border-white/5 rounded-bl-none'
                  }`}>
                    {msg.sender === 'assistant' ? (
                      <div className="prose prose-invert prose-sm max-w-none text-slate-200">
                        <Markdown>{msg.text}</Markdown>
                      </div>
                    ) : (
                      msg.text
                    )}
                  </div>
                </div>
              ))}
              
              {isAssistantTyping && (
                <div className="flex justify-start">
                  <div className="bg-[#1A1625]/95 backdrop-blur-md text-slate-400 border border-white/5 p-4 rounded-2xl rounded-bl-none flex items-center gap-3 shadow-md">
                    <Loader2 size={14} className="animate-spin text-violet-500" />
                    <span className="text-xs font-medium text-slate-400">Strategizing...</span>
                  </div>
                </div>
              )}
            </div>

            {/* Quick Suggestions */}
            {assistantMessages.length === 1 && (
              <div className="px-6 py-4 border-t border-white/5 bg-[#0D0B12]/40 relative z-10">
                <p className="text-[10px] text-slate-500 font-bold uppercase tracking-wider mb-2">Try asking Toji:</p>
                <div className="flex flex-col gap-1.5">
                  {[
                    "What are the best things to do in Jaisalmer?",
                    "How many days should I spend in Udaipur?",
                    "Suggest a packing list for a trip to Munnar"
                  ].map((suggestion, sIdx) => (
                    <button
                      type="button"
                      key={sIdx}
                      onClick={() => handleSendAssistantMessage(suggestion)}
                      className="text-left text-xs bg-[#13101C] hover:bg-violet-950/20 text-slate-400 hover:text-violet-300 border border-white/5 rounded-lg px-3 py-2 transition-all"
                    >
                      {suggestion}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Input Bar */}
            <form 
              onSubmit={(e) => {
                e.preventDefault();
                handleSendAssistantMessage();
              }}
              className="p-4 bg-[#0D0B12] border-t border-white/5 relative z-10 flex gap-2 items-center"
            >
              <input 
                type="text" 
                value={assistantInput}
                onChange={(e) => setAssistantInput(e.target.value)}
                placeholder="Ask Toji's Travel strategist..." 
                className="flex-1 bg-[#13141F] border border-white/10 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-violet-500 placeholder:text-slate-500"
                disabled={isAssistantTyping}
              />
              <button 
                type="submit"
                disabled={isAssistantTyping || !assistantInput.trim()}
                className="w-10 h-10 rounded-xl bg-violet-600 hover:bg-violet-500 flex items-center justify-center text-white shrink-0 transition-all shadow-[0_0_10px_rgba(124,58,237,0.3)] disabled:opacity-44"
              >
                <Send size={16} />
              </button>
            </form>
          </div>
        </div>
      )}
    </>
  );
}

function DestinationCard({ image, name, price, days }: { image: string, name: string, price: string, days: string }) {
  return (
    <div className="group relative rounded-2xl overflow-hidden border border-white/5 bg-[#110E18] cursor-pointer shadow-lg">
      <div className="h-[170px] overflow-hidden relative">
        <img 
          src={image} 
          alt={name} 
          className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
          referrerPolicy="no-referrer"
          onError={(e) => {
            e.currentTarget.onerror = null;
            e.currentTarget.src = "https://upload.wikimedia.org/wikipedia/commons/thumb/a/ae/Victoria_Memorial%2C_Kolkata.jpg/960px-Victoria_Memorial%2C_Kolkata.jpg";
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#110E18] via-transparent to-transparent opacity-90" />
        <button className="absolute top-3 right-3 w-8 h-8 rounded-full bg-black/40 backdrop-blur-md flex items-center justify-center text-white/50 hover:text-white transition-colors border border-white/10">
          <Heart size={14} fill="currentColor" />
        </button>
      </div>
      <div className="p-4 pt-1">
        <h4 className="text-[15px] font-medium text-slate-200 mb-1.5">{name}</h4>
        <div className="flex justify-between items-center text-[11px] font-medium">
          <span className="text-slate-400">{price}</span>
          <span className="text-slate-500">{days}</span>
        </div>
      </div>
    </div>
  );
}

function StatItem({ value, label }: { value: string, label: string }) {
  return (
    <div className="flex flex-col items-center">
      <span className="text-2xl font-light text-slate-200 mb-1 tracking-tight">{value}</span>
      <span className="text-[10px] text-slate-500 font-medium">{label}</span>
    </div>
  );
}
