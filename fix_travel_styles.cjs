const fs = require('fs');
let content = fs.readFileSync('src/pages/AITripPlanner.tsx', 'utf8');

const oldStyles = `const TRAVEL_STYLES = [
  { id: "luxury", label: "Luxury & Comfort", icon: "✨" },
  { id: "budget", label: "Budget Explorer", icon: "🎒" },
  { id: "culture", label: "Cultural Immersion", icon: "🏛️" },
  { id: "relax", label: "Relaxation & Spa", icon: "💆" },
  { id: "adventure", label: "Action & Adventure", icon: "🧗" },
  { id: "family", label: "Family Friendly", icon: "👨‍👩‍👧‍👦" },
  { id: "romantic", label: "Romantic Getaway", icon: "❤️" },
  { id: "party", label: "Party & Nightlife", icon: "🎉" }
];`;

const newStyles = `const TRAVEL_STYLES = [
  { id: "luxury", label: "Luxury & Comfort", icon: "✨", image: "https://images.unsplash.com/photo-1566073771259-6a8506099945?q=80&w=400&auto=format&fit=crop" },
  { id: "budget", label: "Budget Explorer", icon: "🎒", image: "https://images.unsplash.com/photo-1552733407-5d5c46c3bb3b?q=80&w=400&auto=format&fit=crop" },
  { id: "culture", label: "Cultural Immersion", icon: "🏛️", image: "https://images.unsplash.com/photo-1512100356356-de1b84283e18?q=80&w=400&auto=format&fit=crop" },
  { id: "relax", label: "Relaxation & Spa", icon: "💆", image: "https://images.unsplash.com/photo-1540555700478-4be289fbecef?q=80&w=400&auto=format&fit=crop" },
  { id: "adventure", label: "Action & Adventure", icon: "🧗", image: "https://images.unsplash.com/photo-1533587851505-d119e13bf0eb?q=80&w=400&auto=format&fit=crop" },
  { id: "family", label: "Family Friendly", icon: "👨‍👩‍👧‍👦", image: "https://images.unsplash.com/photo-1511895426328-dc8714191300?q=80&w=400&auto=format&fit=crop" },
  { id: "romantic", label: "Romantic Getaway", icon: "❤️", image: "https://images.unsplash.com/photo-1518104593124-ac2eeb9a4f75?q=80&w=400&auto=format&fit=crop" },
  { id: "party", label: "Party & Nightlife", icon: "🎉", image: "https://images.unsplash.com/photo-1514525253161-7a46d19cd819?q=80&w=400&auto=format&fit=crop" }
];`;

content = content.replace(oldStyles, newStyles);

const oldStylesRender = `{TRAVEL_STYLES.map(style => (
                    <button 
                      key={style.id}
                      onClick={() => setFormData(p => ({...p, travelStyle: style.label}))}
                      className={\`p-4 rounded-xl text-left transition-all border flex flex-col gap-3 \${formData.travelStyle === style.label ? 'bg-violet-600/10 border-violet-500 text-white' : 'bg-[#1A1625] border-white/5 text-slate-300 hover:border-white/20'}\`}
                    >
                      <span className="text-xl">{style.icon}</span>
                      <span className="font-medium">{style.label}</span>
                    </button>
                  ))}`;

const newStylesRender = `{TRAVEL_STYLES.map(style => (
                    <button 
                      key={style.id}
                      onClick={() => setFormData(p => ({...p, travelStyle: style.label}))}
                      className={\`relative h-32 rounded-2xl overflow-hidden transition-all border group \${formData.travelStyle === style.label ? 'border-violet-500 ring-2 ring-violet-500/50' : 'border-white/5 hover:border-white/20'}\`}
                    >
                      <img src={style.image} alt={style.label} className="absolute inset-0 w-full h-full object-cover opacity-50 group-hover:opacity-70 transition-opacity" />
                      <div className={\`absolute inset-0 bg-gradient-to-t \${formData.travelStyle === style.label ? 'from-violet-900/90 to-transparent' : 'from-black/80 to-transparent'}\`} />
                      
                      <div className="absolute bottom-4 left-4 right-4 flex flex-col gap-1 text-left z-10">
                        <span className="text-2xl drop-shadow-md">{style.icon}</span>
                        <span className={\`font-bold \${formData.travelStyle === style.label ? 'text-white' : 'text-slate-200'}\`}>{style.label}</span>
                      </div>

                      {formData.travelStyle === style.label && (
                        <div className="absolute top-3 right-3 w-6 h-6 bg-violet-500 rounded-full flex items-center justify-center z-10">
                          <Check size={14} className="text-white" />
                        </div>
                      )}
                    </button>
                  ))}`;

content = content.replace(oldStylesRender, newStylesRender);

fs.writeFileSync('src/pages/AITripPlanner.tsx', content);
