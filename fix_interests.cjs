const fs = require('fs');
let content = fs.readFileSync('src/pages/AITripPlanner.tsx', 'utf8');

const oldInterests = `const INTERESTS = [
  "Local Food", "Museums", "Hidden Gems", "Photography", 
  "Nature", "Adventure", "Nightlife", "Shopping", 
  "History", "Art", "Beach", "Mountains"
];`;

const newInterests = `const INTERESTS = [
  { label: "Local Food", image: "https://images.unsplash.com/photo-1504674900247-0877df9cc836?q=80&w=400&auto=format&fit=crop" },
  { label: "Museums", image: "https://images.unsplash.com/photo-1518998053401-878c3f4125b2?q=80&w=400&auto=format&fit=crop" },
  { label: "Hidden Gems", image: "https://images.unsplash.com/photo-1499696010180-025ef6e1a8f9?q=80&w=400&auto=format&fit=crop" },
  { label: "Photography", image: "https://images.unsplash.com/photo-1516035069371-29a1b244cc32?q=80&w=400&auto=format&fit=crop" },
  { label: "Nature", image: "https://images.unsplash.com/photo-1441974231531-c6227db76b6e?q=80&w=400&auto=format&fit=crop" },
  { label: "Adventure", image: "https://images.unsplash.com/photo-1533587851505-d119e13bf0eb?q=80&w=400&auto=format&fit=crop" },
  { label: "Nightlife", image: "https://images.unsplash.com/photo-1555041469-a586c61ea9bc?q=80&w=400&auto=format&fit=crop" },
  { label: "Shopping", image: "https://images.unsplash.com/photo-1483985988355-763728e1935b?q=80&w=400&auto=format&fit=crop" },
  { label: "History", image: "https://images.unsplash.com/photo-1461360370896-922624d12aa1?q=80&w=400&auto=format&fit=crop" },
  { label: "Art", image: "https://images.unsplash.com/photo-1513364776144-60967b0f800f?q=80&w=400&auto=format&fit=crop" },
  { label: "Beach", image: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?q=80&w=400&auto=format&fit=crop" },
  { label: "Mountains", image: "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?q=80&w=400&auto=format&fit=crop" }
];`;

content = content.replace(oldInterests, newInterests);

const oldInterestsRender = `{INTERESTS.map(interest => (
                  <button 
                    key={interest}
                    onClick={() => toggleInterest(interest)}
                    className={\`py-2.5 px-3 rounded-xl text-sm font-medium transition-all border text-center \${formData.interests.includes(interest) ? 'bg-violet-600/20 border-violet-500 text-violet-200' : 'bg-[#1A1625] border-white/5 text-slate-400 hover:border-white/20 hover:text-slate-200'}\`}
                  >
                    {interest}
                  </button>
                ))}`;

const newInterestsRender = `{INTERESTS.map(interest => (
                  <button 
                    key={interest.label}
                    onClick={() => toggleInterest(interest.label)}
                    className={\`relative h-24 rounded-2xl overflow-hidden transition-all border group \${formData.interests.includes(interest.label) ? 'border-violet-500 ring-2 ring-violet-500/50' : 'border-white/5 hover:border-white/20'}\`}
                  >
                    <img src={interest.image} alt={interest.label} className="absolute inset-0 w-full h-full object-cover opacity-50 group-hover:opacity-70 transition-opacity" />
                    <div className={\`absolute inset-0 bg-gradient-to-t \${formData.interests.includes(interest.label) ? 'from-violet-900/80 to-transparent' : 'from-black/80 to-transparent'}\`} />
                    <span className={\`absolute bottom-3 left-3 right-3 text-sm font-bold text-center \${formData.interests.includes(interest.label) ? 'text-white' : 'text-slate-200'}\`}>
                      {interest.label}
                    </span>
                    {formData.interests.includes(interest.label) && (
                      <div className="absolute top-2 right-2 w-5 h-5 bg-violet-500 rounded-full flex items-center justify-center">
                        <Check size={12} className="text-white" />
                      </div>
                    )}
                  </button>
                ))}`;

content = content.replace(oldInterestsRender, newInterestsRender);

fs.writeFileSync('src/pages/AITripPlanner.tsx', content);
