import React, { useState, useEffect } from 'react';
import { Heart, Search, Filter, X, MapPin, Calendar, Clock, Star, Sparkles, CheckCircle2 } from 'lucide-react';
import { formatCurrency } from '../utils/currency';
import { useFirebase } from '../context/FirebaseContext';
import { saveEntity } from '../lib/firebase';

interface Destination {
  id: number;
  name: string;
  image: string;
  price: number; // raw price in INR
  rating: number;
  description: string;
  category: 'Historical' | 'Nature' | 'Beaches' | 'Deserts' | 'Adventure';
  region: 'Rajasthan' | 'Rest of India';
  attractions: string[];
  duration: string;
  bestTime: string;
}

const ALL_DESTINATIONS: Destination[] = [
  {
    id: 1,
    name: "Jaipur",
    image: "https://upload.wikimedia.org/wikipedia/commons/thumb/4/41/East_facade_Hawa_Mahal_Jaipur_from_ground_level_%28July_2022%29_-_img_01.jpg/960px-East_facade_Hawa_Mahal_Jaipur_from_ground_level_%28July_2022%29_-_img_01.jpg",
    price: 6500,
    rating: 4.8,
    description: "The magnificent Pink City of Rajasthan. Famous for its majestic Hawa Mahal, colossal Amber Fort, vibrant colorful bazaars, and opulent royal history.",
    category: "Historical",
    region: "Rajasthan",
    attractions: ["Amber Palace", "Hawa Mahal (Palace of Winds)", "City Palace", "Jantar Mantar Observatory", "Chokhi Dhani Resort"],
    duration: "2-3 Days",
    bestTime: "October to March"
  },
  {
    id: 2,
    name: "Udaipur",
    image: "https://upload.wikimedia.org/wikipedia/commons/thumb/6/69/Udaipur_City_Palace.jpg/960px-Udaipur_City_Palace.jpg",
    price: 8500,
    rating: 4.9,
    description: "The magical City of Lakes and Venice of the East. Beautiful palaces float on pristine lakes, surrounded by the scenic Aravalli hills.",
    category: "Nature",
    region: "Rajasthan",
    attractions: ["Lake Palace (Taj)", "City Palace Complex", "Lake Pichola Boat Cruise", "Sajjangarh Monsoon Palace", "Jag Mandir Island"],
    duration: "3 Days",
    bestTime: "September to March"
  },
  {
    id: 3,
    name: "Jodhpur",
    image: "https://upload.wikimedia.org/wikipedia/commons/thumb/9/99/Mehrangarh_Fort_sanhita.jpg/960px-Mehrangarh_Fort_sanhita.jpg",
    price: 5800,
    rating: 4.7,
    description: "The legendary Blue City. Dominated by the towering, impregnable Mehrangarh Fort rising over a sea of bright indigo-painted houses.",
    category: "Historical",
    region: "Rajasthan",
    attractions: ["Mehrangarh Fort", "Jaswant Thada", "Umaid Bhawan Palace Museum", "Clock Tower & Sadar Market", "Mandore Gardens"],
    duration: "2 Days",
    bestTime: "October to March"
  },
  {
    id: 4,
    name: "Jaisalmer",
    image: "https://upload.wikimedia.org/wikipedia/commons/thumb/4/47/Jaisalmer_forteresse.jpg/960px-Jaisalmer_forteresse.jpg",
    price: 7200,
    rating: 4.8,
    description: "The surreal Golden City of India. Set in the heart of the great Thar Desert, featuring a spectacular living sandstone fort and vast golden dunes.",
    category: "Deserts",
    region: "Rajasthan",
    attractions: ["Jaisalmer Fort (Sonar Qila)", "Sam Sand Dunes Camel Safari", "Patwon Ki Haveli", "Gadisar Lake", "Desert National Park"],
    duration: "2-3 Days",
    bestTime: "November to February"
  },
  {
    id: 5,
    name: "Agra",
    image: "https://upload.wikimedia.org/wikipedia/commons/thumb/1/1d/Taj_Mahal_%28Edited%29.jpeg/960px-Taj_Mahal_%28Edited%29.jpeg",
    price: 4900,
    rating: 4.9,
    description: "Home of the crown jewel of world architecture - the magnificent Taj Mahal. Experience the absolute pinnacle of Mughal art and romance.",
    category: "Historical",
    region: "Rest of India",
    attractions: ["The Taj Mahal", "Agra Fort", "Fatehpur Sikri", "Tomb of Itimad-ud-Daulah", "Mehtab Bagh sunset view"],
    duration: "1-2 Days",
    bestTime: "November to March"
  },
  {
    id: 6,
    name: "Munnar",
    image: "https://upload.wikimedia.org/wikipedia/commons/thumb/b/b9/Munnar_Overview.jpg/960px-Munnar_Overview.jpg",
    price: 9800,
    rating: 4.8,
    description: "A breathtaking emerald paradise in Kerala. Famous for its sprawling tea plantations, mist-covered valleys, rare flora, and lush wildlife.",
    category: "Nature",
    region: "Rest of India",
    attractions: ["Eravikulam National Park", "Tata Tea Museum", "Mattupetty Dam & Lake", "Anamudi Peak hiking", "Kundala Tea Fields"],
    duration: "3 Days",
    bestTime: "September to May"
  },
  {
    id: 7,
    name: "Ladakh",
    image: "https://upload.wikimedia.org/wikipedia/commons/thumb/b/b2/Pangong_Tso_Pangong_Lake_15.jpg/960px-Pangong_Tso_Pangong_Lake_15.jpg",
    price: 18500,
    rating: 4.9,
    description: "The Land of High Passes. A breathtaking cold desert region with deep blue high-altitude lakes, towering passes, and ancient Tibetan monasteries.",
    category: "Adventure",
    region: "Rest of India",
    attractions: ["Pangong Tso Lake", "Nubra Valley & Sand Dunes", "Khardung La High Pass", "Thiksey Monastery", "Magnetic Hill"],
    duration: "5-7 Days",
    bestTime: "June to September"
  },
  {
    id: 8,
    name: "Goa",
    image: "https://upload.wikimedia.org/wikipedia/commons/thumb/f/fc/BeachFun.jpg/960px-BeachFun.jpg",
    price: 11000,
    rating: 4.7,
    description: "The ultimate beach getaway of India. Blends golden tropical shores, vibrant nightlife, Portuguese colonial charm, and world-class seafood.",
    category: "Beaches",
    region: "Rest of India",
    attractions: ["Baga & Calangute Beaches", "Basilica of Bom Jesus", "Anjuna Flea Market", "Dudhsagar Waterfalls", "Fort Aguada"],
    duration: "3-4 Days",
    bestTime: "November to February"
  },
  {
    id: 9,
    name: "Varanasi",
    image: "https://upload.wikimedia.org/wikipedia/commons/thumb/0/04/Ahilya_Ghat_by_the_Ganges%2C_Varanasi.jpg/960px-Ahilya_Ghat_by_the_Ganges%2C_Varanasi.jpg",
    price: 5200,
    rating: 4.8,
    description: "The spiritual heart of India. One of the oldest continually inhabited cities in the world, renowned for its ancient river ghats and ceremonies.",
    category: "Historical",
    region: "Rest of India",
    attractions: ["Ganga Aarti at Dashashwamedh Ghat", "Kashi Vishwanath Golden Temple", "Sarnath Buddhist Site", "Sunrise Boat Ride", "Banarasi Silk Weaving"],
    duration: "2 Days",
    bestTime: "October to March"
  },
  {
    id: 10,
    name: "Ranthambore",
    image: "https://upload.wikimedia.org/wikipedia/commons/thumb/7/7f/Ranthambore_National_Park.JPG/960px-Ranthambore_National_Park.JPG",
    price: 9000,
    rating: 4.8,
    description: "One of the absolute best wildlife sanctuaries in Northern India. Renowned for its friendly, majestically wandering Bengal Tigers in the wild.",
    category: "Adventure",
    region: "Rajasthan",
    attractions: ["Tiger Safari in Ranthambore Forest", "Colossal Ranthambore Fort", "Padam Talao Lake", "Jogi Mahal Royal Lodge", "Kachida Valley"],
    duration: "2 Days",
    bestTime: "October to April"
  }
];

export default function Destinations() {
  const { user } = useFirebase();
  const [plannedTrip, setPlannedTrip] = useState<any>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [regionFilter, setRegionFilter] = useState<'All' | 'Rajasthan' | 'Rest of India'>('All');
  const [categoryFilter, setCategoryFilter] = useState<string>('All');
  const [selectedDest, setSelectedDest] = useState<Destination | null>(null);
  const [favorites, setFavorites] = useState<number[]>([]);
  const [imageLoaded, setImageLoaded] = useState<Record<number, boolean>>({});

  useEffect(() => {
    const handleSync = () => {
      const tripStr = localStorage.getItem('planned_trip');
      if (tripStr) {
        try {
          setPlannedTrip(JSON.parse(tripStr));
        } catch (e) {}
      } else {
        setPlannedTrip(null);
      }

      const favsStr = localStorage.getItem('favorites_list');
      if (favsStr) {
        try {
          const parsed = JSON.parse(favsStr);
          setFavorites(parsed.map((item: any) => item.id));
        } catch (e) {}
      } else {
        setFavorites([]);
      }
    };

    handleSync();

    window.addEventListener('local-storage-sync', handleSync);
    return () => window.removeEventListener('local-storage-sync', handleSync);
  }, []);

  const toggleFavorite = (dest: Destination, e: React.MouseEvent) => {
    e.stopPropagation();
    
    let updatedFavs: Destination[] = [];
    const favsStr = localStorage.getItem('favorites_list');
    if (favsStr) {
      try { updatedFavs = JSON.parse(favsStr); } catch (err) {}
    }

    const index = updatedFavs.findIndex(f => f.id === dest.id);
    if (index > -1) {
      // Remove
      updatedFavs.splice(index, 1);
      setFavorites(prev => prev.filter(id => id !== dest.id));
    } else {
      // Add
      updatedFavs.push(dest);
      setFavorites(prev => [...prev, dest.id]);
    }
    saveEntity('favorites_list', updatedFavs, user?.uid);
  };

  const handlePlanTrip = (destName: string) => {
    localStorage.setItem('pre_selected_destination', destName);
    window.dispatchEvent(new CustomEvent('navigate', { detail: 'AI Trip Planner' }));
  };

  const symbol = plannedTrip?.currencySymbol || '₹';
  const code = plannedTrip?.currencyCode || 'INR';

  // Filter logic
  const filteredDestinations = ALL_DESTINATIONS.filter(dest => {
    const matchesSearch = dest.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          dest.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          dest.category.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesRegion = regionFilter === 'All' || dest.region === regionFilter;
    const matchesCategory = categoryFilter === 'All' || dest.category === categoryFilter;

    return matchesSearch && matchesRegion && matchesCategory;
  });

  const categories = ['All', 'Historical', 'Nature', 'Beaches', 'Deserts', 'Adventure'];

  return (
    <main className="flex-1 flex flex-col p-8 z-10 overflow-y-auto">
      <header className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
        <div>
          <h2 className="text-3xl font-bold text-white tracking-tight">Explore Destinations</h2>
          <p className="text-slate-400 text-sm mt-1">Discover places worthy of your time, featuring iconic spots in Rajasthan and across India.</p>
        </div>
        
        {/* Search Bar */}
        <div className="flex flex-wrap items-center gap-4 w-full md:w-auto">
          <div className="relative w-full md:w-[280px] flex items-center bg-[#13141F] border border-white/5 rounded-xl h-11">
            <Search className="absolute left-4 text-slate-500" size={16} />
            <input 
              type="text" 
              placeholder="Search destinations..." 
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              className="w-full bg-transparent border-none h-full pl-11 pr-4 text-sm text-slate-200 focus:outline-none placeholder:text-slate-600"
            />
          </div>
        </div>
      </header>

      {/* Filter Tabs */}
      <div className="flex flex-col gap-4 mb-8">
        {/* Region selection tab */}
        <div className="flex bg-white/5 border border-white/5 p-1 rounded-2xl max-w-sm self-start">
          {(['All', 'Rajasthan', 'Rest of India'] as const).map(region => (
            <button
              key={region}
              onClick={() => setRegionFilter(region)}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${regionFilter === region ? 'bg-violet-600 text-white shadow-md' : 'text-slate-400 hover:text-white'}`}
            >
              {region}
            </button>
          ))}
        </div>

        {/* Category tags */}
        <div className="flex flex-wrap items-center gap-2">
          {categories.map(cat => (
            <button
              key={cat}
              onClick={() => setCategoryFilter(cat)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all border ${categoryFilter === cat ? 'bg-[#2D1B4E]/40 text-violet-300 border-violet-500/30' : 'bg-[#13141F] border-white/5 text-slate-400 hover:text-white'}`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {filteredDestinations.length === 0 ? (
        <div className="flex-1 flex flex-col items-center justify-center py-20 bg-white/5 rounded-[32px] border border-white/5">
           <p className="text-slate-400 text-base">No destinations match your search filters.</p>
           <button 
             onClick={() => { setSearchQuery(''); setRegionFilter('All'); setCategoryFilter('All'); }}
             className="text-xs font-bold text-violet-400 hover:text-violet-300 mt-2"
           >
             Clear All Filters
           </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {filteredDestinations.map((dest) => {
            const isFav = favorites.includes(dest.id);
            return (
              <div 
                key={dest.id} 
                onClick={() => setSelectedDest(dest)}
                className="group relative rounded-[28px] overflow-hidden border border-white/5 bg-[#110E18] cursor-pointer shadow-lg hover:shadow-violet-500/10 transition-all duration-300 hover:-translate-y-1.5 flex flex-col"
              >
                {/* Image panel */}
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
                  
                  {/* Favorite button */}
                  <button 
                    onClick={(e) => toggleFavorite(dest, e)}
                    className={`absolute top-4 right-4 w-9 h-9 rounded-full flex items-center justify-center transition-all border backdrop-blur-md ${isFav ? 'bg-rose-500 border-rose-400 text-white shadow-[0_0_15px_rgba(244,63,94,0.4)]' : 'bg-black/40 border-white/10 text-white/60 hover:text-rose-400'}`}
                  >
                    <Heart size={16} fill={isFav ? "currentColor" : "none"} />
                  </button>

                  {/* Rating Badge */}
                  <div className="absolute top-4 left-4 px-2.5 py-1 rounded-xl bg-black/50 backdrop-blur-md border border-white/10 text-xs font-bold text-white flex items-center gap-1">
                    ⭐ {dest.rating}
                  </div>

                  {/* Region badge */}
                  <div className="absolute bottom-4 left-4 px-2.5 py-1 rounded-lg bg-violet-600/90 text-[10px] font-bold text-white tracking-wide uppercase">
                    {dest.region}
                  </div>
                </div>

                {/* Info panel */}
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
            );
          })}
        </div>
      )}

      {/* Details Modal */}
      {selectedDest && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4 overflow-y-auto animate-fade-in">
          <div className="bg-[#12101E] border border-white/10 rounded-[32px] max-w-2xl w-full overflow-hidden shadow-2xl relative max-h-[90vh] flex flex-col">
            
            {/* Header Image */}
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
              
              {/* Close Button */}
              <button 
                onClick={() => setSelectedDest(null)}
                className="absolute top-6 right-6 w-10 h-10 rounded-full bg-black/60 hover:bg-black/80 border border-white/10 flex items-center justify-center text-white/80 hover:text-white transition-all cursor-pointer"
              >
                <X size={20} />
              </button>

              {/* Title & Info */}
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

            {/* Modal Body Contents */}
            <div className="p-6 md:p-8 overflow-y-auto flex-1 space-y-6 scrollbar-hide">
              
              {/* Highlights pills */}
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

              {/* Description */}
              <div>
                <h5 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-2">About {selectedDest.name}</h5>
                <p className="text-sm text-slate-300 leading-relaxed">{selectedDest.description}</p>
              </div>

              {/* Landmarks */}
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

            </div>

            {/* Footer buttons */}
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
