import React, { useState, useEffect } from 'react';
import {
  Home, Sparkles, MapPin, Calendar, Ticket, BookOpen, DollarSign, CloudRain,
  Map, Heart, Headphones, Briefcase, LogOut, LogIn, User as UserIcon, RefreshCw, ShieldCheck
} from 'lucide-react';

import Dashboard from './pages/Dashboard';
import AITripPlanner from './pages/AITripPlanner';
import Destinations from './pages/Destinations';
import Itineraries from './pages/Itineraries';
import Bookings from './pages/Bookings';
import TravelJournal from './pages/TravelJournal';
import BudgetPlanner from './pages/BudgetPlanner';
import Weather from './pages/Weather';
import TravelMap from './pages/TravelMap';
import Favorites from './pages/Favorites';
import Support from './pages/Support';
import PackingSuggestions from './pages/PackingSuggestions';
import { useFirebase } from './context/FirebaseContext';

function App() {
  const [activePage, setActivePage] = useState('Dashboard');
  const { user, loading, syncing, signIn, signInDemo, signOut, syncError } = useFirebase();

  useEffect(() => {
    const handleNavigate = (e) => {
      if (e.detail) {
        setActivePage(e.detail);
      }
    };
    window.addEventListener('navigate', handleNavigate);
    return () => window.removeEventListener('navigate', handleNavigate);
  }, []);


  const renderPage = () => {
    switch (activePage) {
      case 'Dashboard': return <Dashboard />;
      case 'AI Trip Planner': return <AITripPlanner />;
      case 'Destinations': return <Destinations />;
      case 'Itineraries': return <Itineraries />;
      case 'Bookings': return <Bookings />;
      case 'Travel Journal': return <TravelJournal />;
      case 'Budget Planner': return <BudgetPlanner />;
      case 'Weather': return <Weather />;
      case 'Packing': return <PackingSuggestions />;
      case 'Travel Map': return <TravelMap />;
      case 'Favorites': return <Favorites />;
      case 'Support': return <Support />;
      default: return <Dashboard />;
    }
  };

  return (
    <div className="min-h-screen bg-[#08070B] text-slate-200 font-sans flex relative overflow-hidden">
      {/* Background watermark */}
      <div className="absolute bottom-4 right-8 opacity-[0.03] pointer-events-none select-none z-0">
        <h1 className="text-8xl font-black italic tracking-widest text-violet-500" style={{ fontFamily: 'Impact, sans-serif' }}>
          TOJI FUSHIGURO
        </h1>
      </div>

      {/* LEFT SIDEBAR */}
      <aside className="w-[260px] flex flex-col justify-between p-6 z-10 shrink-0 border-r border-white/5">
        <div>
          {/* Logo */}
          <div className="mb-10">
            <h1 className="text-5xl font-black italic tracking-widest text-violet-400 mb-1" style={{ fontFamily: 'Brush Script MT, cursive, Impact, sans-serif' }}>
              TOJI
            </h1>
            <p className="text-[10px] tracking-[0.3em] text-slate-300 font-medium ml-1">
              <span className="text-violet-500">AI</span> TRAVEL PLANNER
            </p>
          </div>

          {/* Navigation */}
          <nav className="space-y-1">
            <NavItem icon={<Home size={18} />} label="Dashboard" active={activePage === 'Dashboard'} onClick={() => setActivePage('Dashboard')} />
            <NavItem icon={<Sparkles size={18} />} label="AI Trip Planner" active={activePage === 'AI Trip Planner'} onClick={() => setActivePage('AI Trip Planner')} />
            <NavItem icon={<MapPin size={18} />} label="Destinations" active={activePage === 'Destinations'} onClick={() => setActivePage('Destinations')} />
            <NavItem icon={<Calendar size={18} />} label="Itineraries" active={activePage === 'Itineraries'} onClick={() => setActivePage('Itineraries')} />
            <NavItem icon={<Ticket size={18} />} label="Bookings" active={activePage === 'Bookings'} onClick={() => setActivePage('Bookings')} />
            <NavItem icon={<BookOpen size={18} />} label="Travel Journal" active={activePage === 'Travel Journal'} onClick={() => setActivePage('Travel Journal')} />
            <NavItem icon={<DollarSign size={18} />} label="Budget Planner" active={activePage === 'Budget Planner'} onClick={() => setActivePage('Budget Planner')} />
            <NavItem icon={<CloudRain size={18} />} label="Weather" active={activePage === 'Weather'} onClick={() => setActivePage('Weather')} />
            <NavItem icon={<Briefcase size={18} />} label="Packing" active={activePage === 'Packing'} onClick={() => setActivePage('Packing')} />
            <NavItem icon={<Map size={18} />} label="Travel Map" active={activePage === 'Travel Map'} onClick={() => setActivePage('Travel Map')} />
            <NavItem icon={<Heart size={18} />} label="Favorites" active={activePage === 'Favorites'} onClick={() => setActivePage('Favorites')} />
            <NavItem icon={<Headphones size={18} />} label="Support" active={activePage === 'Support'} onClick={() => setActivePage('Support')} />
          </nav>
        </div>

        {/* Bottom Left Content */}
        <div className="mt-8 space-y-4">
          <div className="mb-4 opacity-80 flex flex-col items-start">
            <div className="flex flex-row-reverse justify-end gap-2 mb-2">
              <h2 className="text-xl font-bold text-violet-400" style={{ writingMode: 'vertical-rl', textOrientation: 'upright', letterSpacing: '4px' }}>
                天上天下
              </h2>
              <h2 className="text-xl font-bold text-violet-500" style={{ writingMode: 'vertical-rl', textOrientation: 'upright', letterSpacing: '4px' }}>
                唯我独尊
              </h2>
            </div>
            <p className="text-[10px] text-violet-300/80 italic leading-relaxed">
              "Heaven and Earth, I alone<br />am the honored one."
            </p>
          </div>

          {loading ? (
            <div className="flex items-center justify-center p-4 bg-[#13141F]/40 rounded-2xl border border-white/5">
              <RefreshCw size={16} className="animate-spin text-violet-400" />
              <span className="text-xs text-slate-400 ml-2">Loading security...</span>
            </div>
          ) : user ? (
            <div className="bg-[#13141F]/70 p-3.5 rounded-2xl border border-violet-500/10 shadow-lg relative overflow-hidden group">
              <div className="absolute top-0 right-0 p-1">
                <span className="flex h-2 w-2 relative">
                  <span className={`animate-ping absolute inline-flex h-full w-full rounded-full ${syncing ? 'bg-amber-400' : 'bg-emerald-400'} opacity-75`}></span>
                  <span className={`relative inline-flex rounded-full h-2 w-2 ${syncing ? 'bg-amber-500' : 'bg-emerald-500'}`}></span>
                </span>
              </div>
              
              <div className="flex items-center gap-2.5 mb-2.5">
                <img 
                  src={user.photoURL || "/toji-bg.png"} 
                  alt={user.displayName || "Explorer"} 
                  className="w-9 h-9 rounded-full border border-violet-500/30 object-cover"
                  referrerPolicy="no-referrer"
                />
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-bold text-white truncate">{user.displayName || "Demo Strategist"}</p>
                  <p className="text-[9px] text-slate-400 truncate">{user.email || "demo@anonymous.dev"}</p>
                </div>
              </div>

              <div className="flex items-center justify-between border-t border-white/5 pt-2 text-[10px]">
                <span className="text-slate-400 flex items-center gap-1">
                  {syncing ? (
                    <>
                      <RefreshCw size={10} className="animate-spin text-amber-400" />
                      Syncing
                    </>
                  ) : (
                    <>
                      <ShieldCheck size={11} className="text-emerald-400" />
                      Cloud Active
                    </>
                  )}
                </span>
                <button 
                  onClick={signOut}
                  className="text-slate-400 hover:text-red-400 font-bold transition-all flex items-center gap-1"
                >
                  <LogOut size={10} />
                  Leave
                </button>
              </div>
            </div>
          ) : (
            <div className="bg-[#13141F]/40 p-3.5 rounded-2xl border border-white/5 shadow-inner">
              <p className="text-[10px] text-slate-400 font-medium mb-3 leading-relaxed">
                Connect Firebase to sync budget plans, travel journals, map markers and packing lists to the cloud!
              </p>
              
              <div className="space-y-1.5">
                <button
                  onClick={signIn}
                  className="w-full py-2 px-3 rounded-xl bg-violet-600 hover:bg-violet-500 text-white text-[10px] font-bold tracking-wide flex items-center justify-center gap-1.5 shadow-md active:scale-[0.98] transition-all"
                >
                  <LogIn size={11} />
                  Google Cloud Sync
                </button>
                <button
                  onClick={signInDemo}
                  className="w-full py-1.5 px-3 rounded-xl bg-white/5 hover:bg-white/10 text-slate-300 hover:text-white text-[9px] font-bold flex items-center justify-center gap-1.5 active:scale-[0.98] transition-all"
                >
                  <UserIcon size={10} className="text-violet-400" />
                  Try Demo Account
                </button>
              </div>
              {syncError && (
                <p className="text-[9px] text-red-400/90 mt-2 font-medium text-center">
                  {syncError}
                </p>
              )}
            </div>
          )}
        </div>
      </aside>

      {renderPage()}
    </div>
  );
}

function NavItem({ icon, label, active = false, onClick }: { icon: React.ReactNode, label: string, active?: boolean, onClick: () => void }) {
  return (
    <button onClick={onClick} className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${active ? 'bg-[#2D1B4E]/30 text-violet-300 border border-violet-500/20 shadow-inner' : 'text-slate-400 hover:bg-white/5 hover:text-slate-200'}`}>
      <span className={active ? 'text-violet-400' : 'text-slate-500'}>{icon}</span>
      <span className="text-sm font-medium">{label}</span>
    </button>
  );
}

export default App;
