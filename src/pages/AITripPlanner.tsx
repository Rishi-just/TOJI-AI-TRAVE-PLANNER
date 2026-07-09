import React, { useState, useEffect } from 'react';
import { Send, Mic, Sparkles, Loader2, MapPin, Calendar as CalendarIcon, Users, Plane, Car, Heart, Zap, ArrowLeft, ArrowRight, Check, Bolt } from 'lucide-react';
import Markdown from 'react-markdown';
import { getCurrencyForDestination } from '../utils/currency';
import { useFirebase } from '../context/FirebaseContext';
import { saveEntity } from '../lib/firebase';

const INTERESTS = [
  { label: "Local Food", image: "https://upload.wikimedia.org/wikipedia/commons/4/49/Vegetarian_Curry.jpeg" },
  { label: "Museums", image: "https://upload.wikimedia.org/wikipedia/commons/thumb/a/ae/Victoria_Memorial%2C_Kolkata.jpg/960px-Victoria_Memorial%2C_Kolkata.jpg" },
  { label: "Hidden Gems", image: "https://upload.wikimedia.org/wikipedia/commons/thumb/3/35/Chand_Baori_perspective_panorama_%28July_2022%29.jpg/960px-Chand_Baori_perspective_panorama_%28July_2022%29.jpg" },
  { label: "Photography", image: "https://upload.wikimedia.org/wikipedia/commons/thumb/1/1d/Taj_Mahal_%28Edited%29.jpeg/960px-Taj_Mahal_%28Edited%29.jpeg" },
  { label: "Nature", image: "https://upload.wikimedia.org/wikipedia/commons/thumb/8/84/Bengal_tiger_in_Sanjay_Dubri_Tiger_Reserve_December_2024_by_Tisha_Mukherjee_11.jpg/960px-Bengal_tiger_in_Sanjay_Dubri_Tiger_Reserve_December_2024_by_Tisha_Mukherjee_11.jpg" },
  { label: "Adventure", image: "https://upload.wikimedia.org/wikipedia/commons/thumb/b/b2/Pangong_Tso_Pangong_Lake_15.jpg/960px-Pangong_Tso_Pangong_Lake_15.jpg" },
  { label: "Nightlife", image: "https://upload.wikimedia.org/wikipedia/commons/thumb/f/fc/BeachFun.jpg/960px-BeachFun.jpg" },
  { label: "Shopping", image: "https://upload.wikimedia.org/wikipedia/commons/1/16/Crawford_Market.png" },
  { label: "History", image: "https://upload.wikimedia.org/wikipedia/commons/thumb/5/53/Brihadeeswarar_Temple_Thanjavur.jpg/960px-Brihadeeswarar_Temple_Thanjavur.jpg" },
  { label: "Art", image: "https://upload.wikimedia.org/wikipedia/commons/thumb/1/16/Govardhan._Jahangir_Visiting_the_Ascetic_Jadrup._ca._1616-20%2C_Musee_Guimet%2C_Paris.jpg/960px-Govardhan._Jahangir_Visiting_the_Ascetic_Jadrup._ca._1616-20%2C_Musee_Guimet%2C_Paris.jpg" },
  { label: "Beach", image: "https://upload.wikimedia.org/wikipedia/commons/thumb/1/1f/Radha_Nagar_beach%2C_Havelock_Island%2C_Andamn%2C_India-_Sun_set_view.jpg/960px-Radha_Nagar_beach%2C_Havelock_Island%2C_Andamn%2C_India-_Sun_set_view.jpg" },
  { label: "Mountains", image: "https://upload.wikimedia.org/wikipedia/commons/thumb/c/c8/Himalayas_and_allied_ranges_NASA_Landsat_showing_the_eight_thousanders%2C_annotated_with_major_rivers.jpg/960px-Himalayas_and_allied_ranges_NASA_Landsat_showing_the_eight_thousanders%2C_annotated_with_major_rivers.jpg" }
];

const TRAVEL_STYLES = [
  { id: "luxury", label: "Luxury & Comfort", icon: "✨", image: "https://upload.wikimedia.org/wikipedia/commons/thumb/b/b3/Taj_Mahal_Palace_Hotel_photo.jpg/960px-Taj_Mahal_Palace_Hotel_photo.jpg" },
  { id: "budget", label: "Budget Explorer", icon: "🎒", image: "https://upload.wikimedia.org/wikipedia/commons/thumb/b/b6/Paharganj%2C_across_New_Delhi_Railway_station.jpg/960px-Paharganj%2C_across_New_Delhi_Railway_station.jpg" },
  { id: "balanced", label: "Balanced Discovery", icon: "⚖️", image: "https://upload.wikimedia.org/wikipedia/commons/thumb/d/d0/Pushkar.jpg/960px-Pushkar.jpg" },
  { id: "family", label: "Family Friendly", icon: "👨‍👩‍👧‍👦", image: "https://upload.wikimedia.org/wikipedia/commons/thumb/2/2f/The_Coral_Reef_at_the_Andaman_Islands.jpg/960px-The_Coral_Reef_at_the_Andaman_Islands.jpg" },
  { id: "adventure", label: "Adventure Seeker", icon: "⛰️", image: "https://upload.wikimedia.org/wikipedia/commons/thumb/0/03/Manali_City.jpg/960px-Manali_City.jpg" }
];

const ACCOMMODATIONS = [
  { label: "Luxury Hotel", image: "https://upload.wikimedia.org/wikipedia/commons/thumb/6/69/Udaipur_City_Palace.jpg/960px-Udaipur_City_Palace.jpg" },
  { label: "Boutique Hotel", image: "https://upload.wikimedia.org/wikipedia/commons/thumb/e/e6/Patwon_ki_haveli_18.jpg/960px-Patwon_ki_haveli_18.jpg" },
  { label: "Budget Hotel", image: "https://upload.wikimedia.org/wikipedia/commons/thumb/a/a6/Dharamshala_03_%28Cropped%29.jpg/960px-Dharamshala_03_%28Cropped%29.jpg" },
  { label: "Apartment", image: "https://upload.wikimedia.org/wikipedia/commons/thumb/2/24/Marine_Drive%2C_Mumbai.jpg/800px-Marine_Drive%2C_Mumbai.jpg" },
  { label: "Hostel", image: "https://upload.wikimedia.org/wikipedia/commons/thumb/1/1a/Varanasi_Ghat_01.jpg/800px-Varanasi_Ghat_01.jpg" },
  { label: "Resort", image: "https://upload.wikimedia.org/wikipedia/commons/thumb/8/83/Jag_Mandir%2C_Udaipur.jpg/960px-Jag_Mandir%2C_Udaipur.jpg" },
  { label: "Airbnb", image: "https://upload.wikimedia.org/wikipedia/commons/thumb/d/db/Ooty_lake.jpg/960px-Ooty_lake.jpg" }
];

const TRANSPORT_TO = ["Flight", "Train", "Bus", "Car"];
const TRANSPORT_WITHIN = ["Rental Car", "Public Transit", "Taxi", "Walking"];

export default function AITripPlanner() {
  const { user } = useFirebase();
  const [mode, setMode] = useState<'form' | 'chat'>('form');
  const [step, setStep] = useState(1);
  
  // Form State
  const [formData, setFormData] = useState({
    destination: '',
    origin: '',
    startDate: new Date().toISOString().split('T')[0],
    endDate: new Date().toISOString().split('T')[0],
    travelers: 1,
    transportTo: '',
    transportWithin: '',
    interests: [] as string[],
    travelStyle: '',
    accommodation: '',
    budget: 0
  });

  const currencyInfo = getCurrencyForDestination(formData.destination);

  const [chatInput, setChatInput] = useState('');
  const [messages, setMessages] = useState<{sender: 'user'|'assistant', text: string}[]>([]);
  const [isTyping, setIsTyping] = useState(false);
  const [lowLatency, setLowLatency] = useState(true);

  useEffect(() => {
    const preSelected = localStorage.getItem('pre_selected_destination');
    if (preSelected) {
      setFormData(prev => ({ ...prev, destination: preSelected }));
      localStorage.removeItem('pre_selected_destination');
    }
  }, []);

  const toggleInterest = (interest: string) => {
    setFormData(prev => ({
      ...prev,
      interests: prev.interests.includes(interest) 
        ? prev.interests.filter(i => i !== interest)
        : [...prev.interests, interest]
    }));
  };

  const startPlanning = async () => {
    if (!formData.destination || !formData.origin) return;
    
    setMode('chat');
    setIsTyping(true);
    
    const finalBudget = formData.budget > 0 ? Number(formData.budget) : currencyInfo.defaultBudget;
    
    // Create the initial system/user prompt based on form data
    const promptText = `Plan a trip from ${formData.origin} to ${formData.destination} for ${formData.travelers} traveler(s). 
Dates: ${formData.startDate} to ${formData.endDate}.
Transport to reach: ${formData.transportTo}.
Transport within destination: ${formData.transportWithin}.
Interests: ${formData.interests.join(', ')}.
Travel Style: ${formData.travelStyle}.
Accommodation preference: ${formData.accommodation}.
Budget: ${currencyInfo.symbol}${finalBudget} ${currencyInfo.code}.
Please generate a detailed day-by-day itinerary considering these exact preferences.`;

    const initialMessages = [{ sender: 'user' as const, text: promptText }];
    setMessages(initialMessages);

    try {
      const response = await fetch('/api/trips', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          destination: formData.destination,
          startLocation: formData.origin,
          startDate: formData.startDate,
          endDate: formData.endDate,
          travelers: Number(formData.travelers),
          interests: formData.interests,
          accommodation: formData.accommodation,
          transportation: formData.transportWithin,
          transportTo: formData.transportTo,
          travelStyle: formData.travelStyle,
          budget: finalBudget,
          currencySymbol: currencyInfo.symbol,
          currencyCode: currencyInfo.code
        })
      });
      
      const data = await response.json();
      
      if (data.trip) {
        // Save full structured trip containing itinerary and details to local storage and Cloud Firestore
        saveEntity('planned_trip', data.trip, user?.uid);
        window.dispatchEvent(new Event('trip_updated'));
        
        setMessages([
          ...initialMessages, 
          { 
            sender: 'assistant', 
            text: `Welcome to your custom itinerary for **${formData.destination}**! I have meticulously planned a day-by-day journey tailored to your interests in **${formData.interests.join(', ')}**, with stays in **${formData.accommodation}**.

You can now view your complete **day-by-day schedule** in the **Itineraries** tab, select and book your **Flight/Hotel** in the **Bookings** tab, or ask me for any specific modifications right here!` 
          }
        ]);
      } else {
        throw new Error(data.error || 'Failed to generate itinerary');
      }
    } catch (e: any) {
      console.error(e);
      setMessages([...initialMessages, { sender: 'assistant', text: `Failed to connect with our travel strategist. Error: ${e.message || 'Unknown error'}. Please try again.` }]);
    } finally {
      setIsTyping(false);
    }
  };

  const handleSendMessage = async () => {
    if (!chatInput.trim()) return;
    
    const newMessages = [...messages, { sender: 'user' as const, text: chatInput }];
    setMessages(newMessages);
    setChatInput('');
    setIsTyping(true);

    try {
      const response = await fetch('/api/chat/general', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: newMessages,
          trip: {
            destination: formData.destination || 'Unknown',
          },
          lowLatency
        })
      });
      const data = await response.json();
      setMessages([...newMessages, { sender: 'assistant', text: data.reply }]);
    } catch (e) {
      console.error(e);
      setMessages([...newMessages, { sender: 'assistant', text: "Hmph. Network error. We'll plan this later." }]);
    } finally {
      setIsTyping(false);
    }
  };

  return (
    <main className="flex-1 flex flex-col p-8 z-10 overflow-hidden h-screen relative">
      <header className="mb-6 shrink-0">
        <h2 className="text-3xl font-bold text-white tracking-tight">AI Trip Planner</h2>
        <p className="text-slate-400 text-sm mt-1">Let Toji orchestrate your perfect getaway.</p>
      </header>

      {mode === 'form' ? (
        <div className="flex-1 overflow-y-auto rounded-[32px] bg-[#110E18] border border-white/5 shadow-2xl p-6 relative scrollbar-hide">
          <div className="absolute right-0 top-0 h-full w-[40%] bg-[url('/toji-bg.png')] bg-cover bg-[center_top] mix-blend-lighten opacity-10 pointer-events-none [mask-image:linear-gradient(to_left,black_20%,transparent)] fixed" />
          
          <div className="max-w-3xl mx-auto pb-8 relative z-10">
            
            <div className="mb-6">
              <button onClick={() => window.dispatchEvent(new CustomEvent('navigate', { detail: 'Dashboard' }))} className="flex items-center gap-2 text-slate-400 hover:text-white mb-6 text-sm font-medium transition-colors">
                <ArrowLeft size={16} /> Back to Dashboard
              </button>
              <h2 className="text-3xl font-bold text-white mb-2 tracking-tight">Plan Your Adventure</h2>
              <p className="text-slate-400 text-sm mb-4">Step {step} of 5 - Let's create your perfect trip</p>
              <div className="flex gap-2">
                {[1, 2, 3, 4, 5].map(i => (
                  <div key={i} className={`h-1 flex-1 rounded-full ${step >= i ? 'bg-violet-500 shadow-[0_0_10px_rgba(139,92,246,0.5)]' : 'bg-white/10'}`} />
                ))}
              </div>
            </div>

            {/* Destinations */}
            {step === 1 && (
            <section className="space-y-3 animate-in fade-in slide-in-from-bottom-4 duration-500">
              <div className="space-y-3">
                <label className="flex items-center gap-2 text-base font-bold text-white">
                  <MapPin size={20} /> Where are you going?
                </label>
                <input 
                  type="text" 
                  value={formData.destination}
                  onChange={e => setFormData({...formData, destination: e.target.value})}
                  placeholder="Type to search: Delhi, Mumbai, Goa, Bangkok..."
                  className="w-full bg-[#1A1625] border border-white/10 rounded-2xl px-4 py-3 text-sm text-white focus:outline-none focus:border-violet-500 transition-colors placeholder:text-slate-600"
                />
              </div>

              <div className="space-y-3">
                <label className="flex items-center gap-2 text-base font-bold text-white">
                  <MapPin size={20} /> Where are you starting from?
                </label>
                <input 
                  type="text" 
                  value={formData.origin}
                  onChange={e => setFormData({...formData, origin: e.target.value})}
                  placeholder="e.g. Delhi, Mumbai, New York..."
                  className="w-full bg-[#1A1625] border border-white/10 rounded-2xl px-4 py-3 text-sm text-white focus:outline-none focus:border-violet-500 transition-colors placeholder:text-slate-600"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-3">
                  <label className="block text-sm font-bold text-white">Start Date</label>
                  <div className="relative">
                    <input 
                      type="date"
                      value={formData.startDate}
                      onChange={e => setFormData({...formData, startDate: e.target.value})}
                      className="w-full bg-[#1A1625] border border-white/10 rounded-2xl px-4 py-3 text-sm text-white focus:outline-none focus:border-violet-500 transition-colors [color-scheme:dark]"
                    />
                  </div>
                </div>
                <div className="space-y-3">
                  <label className="block text-sm font-bold text-white">End Date</label>
                  <div className="relative">
                    <input 
                      type="date" 
                      value={formData.endDate}
                      onChange={e => setFormData({...formData, endDate: e.target.value})}
                      className="w-full bg-[#1A1625] border border-white/10 rounded-2xl px-4 py-3 text-sm text-white focus:outline-none focus:border-violet-500 transition-colors [color-scheme:dark]"
                    />
                  </div>
                </div>
              </div>
            </section>
            )}

            {/* Logistics */}
            {step === 2 && (
            <section className="space-y-5 animate-in fade-in slide-in-from-bottom-4 duration-500">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div className="space-y-3">
                  <label className="flex items-center gap-2 text-base font-bold text-white">
                    <Users size={20} /> Number of Travelers
                  </label>
                  <div className="flex items-center gap-4">
                    <button onClick={() => setFormData(p => ({...p, travelers: Math.max(1, p.travelers - 1)}))} className="w-10 h-10 rounded-xl bg-[#1A1625] border border-white/10 flex items-center justify-center text-white text-xl hover:bg-white/10 transition-colors">-</button>
                    <span className="text-xl font-bold text-white w-8 text-center">{formData.travelers}</span>
                    <button onClick={() => setFormData(p => ({...p, travelers: p.travelers + 1}))} className="w-10 h-10 rounded-xl bg-[#1A1625] border border-white/10 flex items-center justify-center text-white text-xl hover:bg-white/10 transition-colors">+</button>
                  </div>
                </div>

                <div className="space-y-3">
                  <label className="flex items-center gap-2 text-base font-bold text-white">
                    <span className="text-violet-400 font-black text-lg">{currencyInfo.symbol}</span> Trip Budget ({currencyInfo.code})
                  </label>
                  <div className="relative flex items-center">
                    <span className="absolute left-4 text-slate-400 font-bold text-base">{currencyInfo.symbol}</span>
                    <input 
                      type="number"
                      value={formData.budget || ''}
                      placeholder={`Default: ${currencyInfo.defaultBudget}`}
                      onChange={e => setFormData({...formData, budget: e.target.value ? Number(e.target.value) : 0})}
                      className="w-full bg-[#1A1625] border border-white/10 rounded-2xl pl-10 pr-4 py-3 text-sm text-white focus:outline-none focus:border-violet-500 transition-colors [color-scheme:dark]"
                    />
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div className="space-y-3">
                  <label className="flex items-center gap-2 text-base font-bold text-white">
                    <Plane size={20} /> Transport to reach there
                  </label>
                  <div className="flex flex-wrap gap-3">
                    {TRANSPORT_TO.map(t => (
                      <button 
                        key={t}
                        onClick={() => setFormData(p => ({...p, transportTo: t}))}
                        className={`px-4 py-2 rounded-xl text-sm font-medium transition-all border ${formData.transportTo === t ? 'bg-violet-600 border-violet-500 text-white shadow-[0_0_15px_rgba(124,58,237,0.3)]' : 'bg-[#1A1625] border-white/10 text-slate-400 hover:text-white hover:border-white/20'}`}
                      >
                        {t}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-3">
                  <label className="flex items-center gap-2 text-base font-bold text-white">
                    <Car size={20} /> Transport within destination
                  </label>
                  <div className="flex flex-wrap gap-3">
                    {TRANSPORT_WITHIN.map(t => (
                      <button 
                        key={t}
                        onClick={() => setFormData(p => ({...p, transportWithin: t}))}
                        className={`px-4 py-2 rounded-xl text-sm font-medium transition-all border ${formData.transportWithin === t ? 'bg-violet-600 border-violet-500 text-white shadow-[0_0_15px_rgba(124,58,237,0.3)]' : 'bg-[#1A1625] border-white/10 text-slate-400 hover:text-white hover:border-white/20'}`}
                      >
                        {t}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </section>
            )}

            {/* Interests */}
            {step === 3 && (
            <section className="space-y-3 bg-[#161320]/50 p-8 rounded-3xl border border-white/5 animate-in fade-in slide-in-from-bottom-4 duration-500">
              <label className="flex items-center gap-2 text-base font-bold text-white">
                <Heart size={20} /> What interests you? (Select at least 1)
              </label>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                {INTERESTS.map(interest => (
                  <button 
                    key={interest.label}
                    onClick={() => toggleInterest(interest.label)}
                    className={`relative h-24 rounded-2xl overflow-hidden transition-all border group ${formData.interests.includes(interest.label) ? 'border-violet-500 ring-2 ring-violet-500/50' : 'border-white/5 hover:border-white/20'}`}
                  >
                    <img 
                      src={interest.image} 
                      alt={interest.label} 
                      referrerPolicy="no-referrer"
                      onError={(e) => { e.currentTarget.src = "https://upload.wikimedia.org/wikipedia/commons/thumb/6/69/Udaipur_City_Palace.jpg/960px-Udaipur_City_Palace.jpg"; }}
                      className="absolute inset-0 w-full h-full object-cover opacity-50 group-hover:opacity-70 transition-opacity" 
                    />
                    <div className={`absolute inset-0 bg-gradient-to-t ${formData.interests.includes(interest.label) ? 'from-violet-900/80 to-transparent' : 'from-black/80 to-transparent'}`} />
                    <span className={`absolute bottom-3 left-3 right-3 text-sm font-bold text-center ${formData.interests.includes(interest.label) ? 'text-white' : 'text-slate-200'}`}>
                      {interest.label}
                    </span>
                    {formData.interests.includes(interest.label) && (
                      <div className="absolute top-2 right-2 w-5 h-5 bg-violet-500 rounded-full flex items-center justify-center">
                        <Check size={12} className="text-white" />
                      </div>
                    )}
                  </button>
                ))}
              </div>
            </section>
            )}

            {/* Travel Style */}
            {step === 4 && (
            <section className="space-y-5 animate-in fade-in slide-in-from-bottom-4 duration-500">
              <div className="space-y-3">
                <label className="flex items-center gap-2 text-base font-bold text-white">
                  <Zap size={20} /> What's your travel style?
                </label>
                <div className="grid grid-cols-2 gap-4">
                  {TRAVEL_STYLES.map(style => (
                    <button 
                      key={style.id}
                      onClick={() => setFormData(p => ({...p, travelStyle: style.label}))}
                      className={`relative h-32 rounded-2xl overflow-hidden transition-all border group ${formData.travelStyle === style.label ? 'border-violet-500 ring-2 ring-violet-500/50' : 'border-white/5 hover:border-white/20'}`}
                    >
                      <img 
                        src={style.image} 
                        alt={style.label} 
                        referrerPolicy="no-referrer"
                        onError={(e) => { e.currentTarget.src = "https://upload.wikimedia.org/wikipedia/commons/thumb/6/69/Udaipur_City_Palace.jpg/960px-Udaipur_City_Palace.jpg"; }}
                        className="absolute inset-0 w-full h-full object-cover opacity-50 group-hover:opacity-70 transition-opacity" 
                      />
                      <div className={`absolute inset-0 bg-gradient-to-t ${formData.travelStyle === style.label ? 'from-violet-900/90 to-transparent' : 'from-black/80 to-transparent'}`} />
                      
                      <div className="absolute bottom-4 left-4 right-4 flex flex-col gap-1 text-left z-10">
                        <span className="text-2xl drop-shadow-md">{style.icon}</span>
                        <span className={`font-bold ${formData.travelStyle === style.label ? 'text-white' : 'text-slate-200'}`}>{style.label}</span>
                      </div>

                      {formData.travelStyle === style.label && (
                        <div className="absolute top-3 right-3 w-6 h-6 bg-violet-500 rounded-full flex items-center justify-center z-10">
                          <Check size={14} className="text-white" />
                        </div>
                      )}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-3">
                <label className="flex items-center gap-2 text-base font-bold text-white">
                  Accommodation Type
                </label>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  {ACCOMMODATIONS.map(acc => (
                    <button 
                      key={acc.label}
                      onClick={() => setFormData(p => ({...p, accommodation: acc.label}))}
                      className={`relative h-24 rounded-2xl overflow-hidden transition-all border group ${formData.accommodation === acc.label ? 'border-violet-500 ring-2 ring-violet-500/50' : 'border-white/5 hover:border-white/20'}`}
                    >
                      <img 
                        src={acc.image} 
                        alt={acc.label} 
                        referrerPolicy="no-referrer"
                        onError={(e) => { e.currentTarget.src = "https://upload.wikimedia.org/wikipedia/commons/thumb/6/69/Udaipur_City_Palace.jpg/960px-Udaipur_City_Palace.jpg"; }}
                        className="absolute inset-0 w-full h-full object-cover opacity-50 group-hover:opacity-70 transition-opacity" 
                      />
                      <div className={`absolute inset-0 bg-gradient-to-t ${formData.accommodation === acc.label ? 'from-violet-900/80 to-transparent' : 'from-black/80 to-transparent'}`} />
                      <span className={`absolute bottom-3 left-3 right-3 text-sm font-bold text-center ${formData.accommodation === acc.label ? 'text-white' : 'text-slate-200'}`}>
                        {acc.label}
                      </span>
                      {formData.accommodation === acc.label && (
                        <div className="absolute top-2 right-2 w-5 h-5 bg-violet-500 rounded-full flex items-center justify-center z-10">
                          <Check size={12} className="text-white" />
                        </div>
                      )}
                    </button>
                  ))}
                </div>
              </div>
            </section>

            )}

            {/* Review & Build */}
            {step === 5 && (
            <section className="space-y-5 animate-in fade-in slide-in-from-bottom-4 duration-500">
              <div className="bg-[#1A1625] rounded-3xl p-6 border border-white/5 space-y-4">
                <h3 className="text-xl font-bold text-white mb-4">Review Your Trip</h3>
                
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <span className="block text-slate-500 mb-1">Route</span>
                    <span className="text-white font-medium">{formData.origin || 'Not set'} → {formData.destination || 'Not set'}</span>
                  </div>
                  <div>
                    <span className="block text-slate-500 mb-1">Dates</span>
                    <span className="text-white font-medium">{formData.startDate || 'Not set'} to {formData.endDate || 'Not set'}</span>
                  </div>
                  <div>
                    <span className="block text-slate-500 mb-1">Travelers</span>
                    <span className="text-white font-medium">{formData.travelers}</span>
                  </div>
                  <div>
                    <span className="block text-slate-500 mb-1">Transport</span>
                    <span className="text-white font-medium">{formData.transportTo || 'Not set'} / {formData.transportWithin || 'Not set'}</span>
                  </div>
                  <div>
                    <span className="block text-slate-500 mb-1">Travel Style</span>
                    <span className="text-white font-medium">{formData.travelStyle || 'Not set'} ({formData.accommodation || 'Not set'})</span>
                  </div>
                  <div>
                    <span className="block text-slate-500 mb-1">Interests</span>
                    <span className="text-white font-medium">{formData.interests.length > 0 ? formData.interests.join(', ') : 'Not set'}</span>
                  </div>
                </div>
              </div>

              <div className="pt-4 flex justify-center">
                <button 
                  onClick={startPlanning}
                  disabled={!formData.destination || !formData.origin}
                  className="bg-gradient-to-r from-[#4C248A] to-[#2D1B4E] hover:from-[#5b2bae] hover:to-[#382260] text-white px-8 py-3 rounded-full font-bold text-base transition-all shadow-[0_0_30px_rgba(124,58,237,0.3)] disabled:opacity-50 flex items-center gap-2"
                >
                  <Sparkles size={20} /> Build My Itinerary
                </button>
              </div>
            </section>
            )}

            {/* Navigation Buttons */}
            <div className="flex justify-between mt-8 pt-5 border-t border-white/5">
              <button 
                onClick={() => setStep(Math.max(1, step - 1))}
                className={`flex items-center gap-2 px-5 py-2.5 rounded-xl font-medium transition-colors ${step === 1 ? 'opacity-0 pointer-events-none' : 'bg-white/5 text-slate-300 hover:bg-white/10 hover:text-white'}`}
              >
                <ArrowLeft size={18} /> Back
              </button>
              
              {step < 5 && (
                <button 
                  onClick={() => setStep(Math.min(5, step + 1))}
                  className="flex items-center gap-2 bg-violet-600 hover:bg-violet-500 text-white px-6 py-2.5 rounded-xl font-medium transition-all shadow-[0_0_15px_rgba(124,58,237,0.3)]"
                >
                  Next Step <ArrowRight size={18} />
                </button>
              )}
            </div>

          </div>
        </div>
      ) : (
        <div className="flex-1 rounded-[32px] bg-[#110E18] border border-white/5 shadow-2xl flex flex-col overflow-hidden relative">
          <div className="absolute right-[-10%] top-0 h-[100%] w-[60%] bg-[url('/toji-bg.png')] bg-cover bg-[center_top] mix-blend-lighten opacity-30 pointer-events-none [mask-image:linear-gradient(to_left,black_40%,transparent)]" />
          
          {/* Chat Panel Header with Low-Latency Toggle */}
          <div className="p-6 bg-[#161220] border-b border-white/5 flex justify-between items-center z-10 relative">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-violet-600/20 border border-violet-500/30 flex items-center justify-center text-violet-400">
                <Sparkles size={20} className="animate-pulse" />
              </div>
              <div>
                <h3 className="text-base font-bold text-white tracking-tight">Toji's Co-Pilot Chat</h3>
                <p className="text-[10px] text-slate-400 uppercase tracking-wider font-semibold">Active Planning Mode</p>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2 bg-[#0F0D15] border border-white/5 px-4 py-1.5 rounded-full">
                <span className="text-xs text-slate-300 flex items-center gap-2 font-medium">
                  <Bolt size={14} className={lowLatency ? "text-amber-400 animate-pulse animate-duration-1000" : "text-slate-500"} />
                  Fast Mode
                </span>
                <button
                  type="button"
                  onClick={() => setLowLatency(!lowLatency)}
                  className={`relative inline-flex h-4 w-8 shrink-0 cursor-pointer rounded-full border border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${lowLatency ? 'bg-amber-500' : 'bg-slate-700'}`}
                >
                  <span className={`pointer-events-none inline-block h-3 w-3 transform rounded-full bg-[#110E18] shadow ring-0 transition duration-200 ease-in-out ${lowLatency ? 'translate-x-4' : 'translate-x-0'}`} />
                </button>
              </div>
              <button
                onClick={() => setMode('form')}
                className="text-xs bg-white/5 hover:bg-white/10 text-slate-300 hover:text-white px-3 py-1.5 rounded-xl transition-all"
              >
                Back to Form
              </button>
            </div>
          </div>
          
          <div className="flex-1 p-8 overflow-y-auto space-y-6 z-10 scrollbar-hide">
            {messages.map((msg, i) => (
              <div key={i} className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div className={`max-w-[75%] p-5 rounded-2xl text-[15px] leading-relaxed shadow-lg ${msg.sender === 'user' ? 'bg-gradient-to-r from-[#4C248A] to-[#2D1B4E] text-white rounded-br-none border border-violet-500/30' : 'bg-[#1A1625]/95 backdrop-blur-md text-slate-200 border border-white/10 rounded-bl-none'}`}>
                  {msg.sender === 'assistant' ? (
                    <div className="prose prose-invert prose-sm max-w-none">
                      <Markdown>{msg.text}</Markdown>
                    </div>
                  ) : (
                    msg.text
                  )}
                </div>
              </div>
            ))}
            {isTyping && (
              <div className="flex justify-start">
                <div className="bg-[#1A1625]/95 backdrop-blur-md text-slate-400 border border-white/10 p-5 rounded-2xl rounded-bl-none flex items-center gap-3">
                  <Loader2 size={16} className="animate-spin text-violet-500" />
                  <span className="text-sm font-medium">Strategizing...</span>
                </div>
              </div>
            )}
          </div>
          
          <div className="p-6 bg-[#08070B]/80 backdrop-blur-xl border-t border-white/5 z-10">
            <div className="flex items-center gap-3 bg-[#13141F] border border-white/10 rounded-2xl p-2 shadow-inner">
              <button className="w-10 h-10 rounded-xl bg-white/5 flex items-center justify-center text-slate-400 hover:text-violet-400 transition-colors shrink-0">
                <Sparkles size={20} />
              </button>
              <input 
                type="text" 
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
                placeholder="Ask Toji for modifications..." 
                className="flex-1 bg-transparent border-none px-4 py-3 text-base text-white focus:outline-none placeholder:text-slate-500"
              />
              <button className="w-10 h-10 rounded-xl bg-white/5 flex items-center justify-center text-slate-400 hover:text-white transition-colors shrink-0">
                <Mic size={20} />
              </button>
              <button 
                onClick={handleSendMessage}
                disabled={isTyping || !chatInput.trim()}
                className="w-10 h-10 rounded-xl bg-violet-600 hover:bg-violet-500 flex items-center justify-center text-white shrink-0 transition-colors shadow-[0_0_15px_rgba(124,58,237,0.4)] disabled:opacity-50">
                <Send size={18} className="ml-1" />
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
