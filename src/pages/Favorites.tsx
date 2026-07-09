import React, { useState, useEffect } from 'react';
import { Heart, Star, Calendar, Clock, X, Sparkles, CheckCircle2 } from 'lucide-react';
import { formatCurrency } from '../utils/currency';
import { useFirebase } from '../context/FirebaseContext';
import { saveEntity } from '../lib/firebase';

interface Destination {
  id: number;
  name: string;
  image: string;
  price: number;
  rating: number;
  description: string;
  category: string;
  region: string;
  attractions: string[];
  duration: string;
  bestTime: string;
}

export default function Favorites() {
  const { user } = useFirebase();
  const [favorites, setFavorites] = useState<Destination[]>([]);
  const [selectedDest, setSelectedDest] = useState<Destination | null>(null);
  const [plannedTrip, setPlannedTrip] = useState<any>(null);
  const [imageLoaded, setImageLoaded] = useState<Record<number, boolean>>({});

  useEffect(() => {
    const handleSync = () => {
      const favsStr = localStorage.getItem('favorites_list');
      if (favsStr) {
        try {
          setFavorites(JSON.parse(favsStr));
        } catch (e) {}
      } else {
        setFavorites([]);
      }

      const tripStr = localStorage.getItem('planned_trip');
      if (tripStr) {
        try {
          setPlannedTrip(JSON.parse(tripStr));
        } catch (e) {}
      } else {
        setPlannedTrip(null);
      }
    };

    handleSync();

    window.addEventListener('local-storage-sync', handleSync);
    return () => window.removeEventListener('local-storage-sync', handleSync);
  }, []);

  const removeFavorite = (destId: number, e: React.MouseEvent) => {
    e.stopPropagation();
    const updated = favorites.filter(f => f.id !== destId);
    setFavorites(updated);
    saveEntity('favorites_list', updated, user?.uid);
  };

  const handlePlanTrip = (destName: string) => {
    localStorage.setItem('pre_selected_destination', destName);
    window.dispatchEvent(new CustomEvent('navigate', { detail: 'AI Trip Planner' }));
  };

  const symbol = plannedTrip?.currencySymbol || '₹';
  const code = plannedTrip?.currencyCode || 'INR';

  return (
    <main className="flex-1 flex flex-col p-8 z-10 overflow-y-auto">
      <header className="mb-8">
        <h2 className="text-3xl font-bold text-white tracking-tight">Favorites</h2>
        <p className="text-slate-400 text-sm mt-1">Your personal bucket list of handpicked destinations.</p>
      </header>

      {favorites.length === 0 ? (
        <div className="flex-1 flex flex-col items-center justify-center text-center mt-20 p-8 bg-white/5 border border-white/5 rounded-[32px]">
          <Heart size={48} className="text-white/10 mb-4 animate-bounce" />
          <p className="text-slate-300 text-lg font-semibold">No favorites yet</p>
          <p className="text-slate-500 text-xs mt-1 max-w-sm">
            Head to the Explore Destinations page, and hit the heart icon on cities you'd love to visit!
          </p>
          <button 
            onClick={() => window.dispatchEvent(new CustomEvent('navigate', { detail: 'Destinations' }))}
            className="mt-6 px-5 py-2.5 rounded-xl bg-violet-600 hover:bg-violet-700 text-white text-xs font-bold transition-all shadow-md cursor-pointer"
          >
            Explore Destinations
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {favorites.map((dest) => (
            <div 
              key={dest.id} 
              onClick={() => setSelectedDest(dest)}
              className="group relative rounded-[28px] overflow-hidden border border-white/5 bg-[#110E18] cursor-pointer shadow-lg hover:shadow-violet-500/10 transition-all duration-300 hover:-translate-y-1.5 flex flex-col"
            >
              <div className="h-[240px] overflow-hidden relative bg-[#1A1625]/40 flex items-center justify-center">
                {/* Shimmer / Skeleton Loader */}
                {!imageLoaded[dest.id] && (
                  <div className="absolute inset-0 bg-gradient-to-r from-slate-950 via-[#1A1625] to-slate-950 animate-pulse flex items-center justify-center">
                    <div className="w-6 h-6 rounded-full border-2 border-t-violet-500 border-r-transparent border-b-transparent border-l-transparent animate-spin" />
                  </div>
                )}
                <img 
                  src={dest.image} 
                  alt={dest.name} 
                  loading="lazy"
                  referrerPolicy="no-referrer"
                  onLoad={() => setImageLoaded(prev => ({ ...prev, [dest.id]: true }))}
                  onError={(e) => {
                    e.currentTarget.onerror = null;
                    e.currentTarget.src = "https://upload.wikimedia.org/wikipedia/commons/thumb/a/ae/Victoria_Memorial%2C_Kolkata.jpg/960px-Victoria_Memorial%2C_Kolkata.jpg";
                    setImageLoaded(prev => ({ ...prev, [dest.id]: true }));
                  }}
                  className={`w-full h-full object-cover transition-all duration-700 group-hover:scale-105 ${imageLoaded[dest.id] ? 'opacity-100' : 'opacity-0'}`} 
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#110E18] via-black/10 to-transparent" />
                
                <button 
                  onClick={(e) => removeFavorite(dest.id, e)}
                  className="absolute top-4 right-4 w-9 h-9 rounded-full flex items-center justify-center bg-rose-500 border border-rose-400 text-white shadow-[0_0_15px_rgba(244,63,94,0.4)] transition-all cursor-pointer hover:scale-105"
                  title="Remove from favorites"
                >
                  <Heart size={16} fill="currentColor" />
                </button>

                <div className="absolute top-4 left-4 px-2.5 py-1 rounded-xl bg-black/50 backdrop-blur-md border border-white/10 text-xs font-bold text-white flex items-center gap-1">
                  ⭐ {dest.rating}
                </div>

                <div className="absolute bottom-4 left-4 px-2.5 py-1 rounded-lg bg-violet-600/90 text-[10px] font-bold text-white tracking-wide uppercase">
                  {dest.region}
                </div>
              </div>

              <div className="p-5 flex-1 flex flex-col justify-between">
                <div>
                  <h4 className="text-lg font-bold text-white mb-1 group-hover:text-violet-400 transition-colors">{dest.name}</h4>
                  <p className="text-xs text-slate-400 line-clamp-2 mb-4 leading-relaxed">{dest.description}</p>
                </div>
                
                <div className="flex justify-between items-end pt-3 border-t border-white/5">
                  <div>
                    <span className="text-[10px] text-slate-500 block mb-0.5 uppercase tracking-wider font-bold">Est. Daily Budget</span>
                    <span className="text-sm font-bold text-violet-300">{formatCurrency(dest.price, symbol, code)}</span>
                  </div>
                  <button className="text-xs font-bold text-slate-300 bg-white/5 group-hover:bg-violet-600 group-hover:text-white px-3.5 py-2 rounded-xl transition-all cursor-pointer">
                    View Details
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Details Modal */}
      {selectedDest && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4 overflow-y-auto animate-fade-in">
          <div className="bg-[#12101E] border border-white/10 rounded-[32px] max-w-2xl w-full overflow-hidden shadow-2xl relative max-h-[90vh] flex flex-col">
            
            <div className="h-[280px] w-full relative shrink-0">
              <img 
                src={selectedDest.image} 
                alt={selectedDest.name} 
                referrerPolicy="no-referrer"
                onError={(e) => {
                  e.currentTarget.onerror = null;
                  e.currentTarget.src = "https://upload.wikimedia.org/wikipedia/commons/thumb/a/ae/Victoria_Memorial%2C_Kolkata.jpg/960px-Victoria_Memorial%2C_Kolkata.jpg";
                }}
                className="w-full h-full object-cover" 
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#12101E] via-black/30 to-black/60" />
              
              <button 
                onClick={() => setSelectedDest(null)}
                className="absolute top-6 right-6 w-10 h-10 rounded-full bg-black/60 hover:bg-black/80 border border-white/10 flex items-center justify-center text-white/80 hover:text-white transition-all cursor-pointer"
              >
                <X size={20} />
              </button>

              <div className="absolute bottom-6 left-6 right-6">
                <div className="flex items-center gap-2 mb-2">
                  <span className="text-[10px] font-bold tracking-wider uppercase px-2.5 py-1 rounded bg-violet-600 text-white">
                    {selectedDest.region}
                  </span>
                  <span className="text-[10px] font-bold tracking-wider uppercase px-2.5 py-1 rounded bg-black/40 border border-white/10 text-slate-300">
                    {selectedDest.category}
                  </span>
                </div>
                <h3 className="text-3xl font-extrabold text-white">{selectedDest.name}</h3>
              </div>
            </div>

            <div className="p-6 md:p-8 overflow-y-auto flex-1 space-y-6 scrollbar-hide">
              <div className="grid grid-cols-3 gap-4 bg-black/40 border border-white/5 p-4 rounded-2xl">
                <div className="text-center">
                  <span className="block text-[10px] text-slate-500 font-bold uppercase tracking-wider mb-1">Rating</span>
                  <div className="flex items-center justify-center gap-1 text-sm font-bold text-white">
                    <Star size={14} className="text-amber-400 fill-amber-400" />
                    {selectedDest.rating} / 5.0
                  </div>
                </div>
                <div className="text-center border-x border-white/5">
                  <span className="block text-[10px] text-slate-500 font-bold uppercase tracking-wider mb-1">Best Time</span>
                  <div className="flex items-center justify-center gap-1 text-xs font-bold text-white">
                    <Calendar size={14} className="text-pink-400" />
                    {selectedDest.bestTime}
                  </div>
                </div>
                <div className="text-center">
                  <span className="block text-[10px] text-slate-500 font-bold uppercase tracking-wider mb-1">Suggested</span>
                  <div className="flex items-center justify-center gap-1 text-xs font-bold text-white">
                    <Clock size={14} className="text-cyan-400" />
                    {selectedDest.duration}
                  </div>
                </div>
              </div>

              <div>
                <h5 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-2">About {selectedDest.name}</h5>
                <p className="text-sm text-slate-300 leading-relaxed">{selectedDest.description}</p>
              </div>

              {selectedDest.attractions && selectedDest.attractions.length > 0 && (
                <div>
                  <h5 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-3">Top Highlights & Landmarks</h5>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {selectedDest.attractions.map((sight, idx) => (
                      <div key={idx} className="flex items-center gap-2.5 p-3 rounded-xl bg-white/5 border border-white/5">
                        <CheckCircle2 className="text-emerald-400 shrink-0" size={16} />
                        <span className="text-xs font-semibold text-slate-200">{sight}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="p-6 border-t border-white/5 bg-black/40 flex items-center justify-between gap-4 shrink-0">
              <div>
                <span className="block text-[10px] text-slate-500 font-bold uppercase tracking-wider">Est. Budget / Person</span>
                <span className="text-lg font-bold text-violet-300">{formatCurrency(selectedDest.price, symbol, code)}</span>
              </div>

              <button 
                onClick={() => handlePlanTrip(selectedDest.name)}
                className="flex items-center gap-2 bg-violet-600 hover:bg-violet-700 text-white font-bold px-6 py-3.5 rounded-2xl text-xs shadow-lg shadow-violet-900/30 transition-all hover:scale-[1.02] active:scale-[0.98] cursor-pointer"
              >
                <Sparkles size={14} /> Plan Trip for {selectedDest.name}
              </button>
            </div>

          </div>
        </div>
      )}
    </main>
  );
}
