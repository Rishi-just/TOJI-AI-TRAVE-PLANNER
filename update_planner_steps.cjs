const fs = require('fs');
let content = fs.readFileSync('src/pages/AITripPlanner.tsx', 'utf8');

const importsToReplace = `import { Send, Mic, Sparkles, Loader2, MapPin, Calendar as CalendarIcon, Users, Plane, Car, Heart, Zap, Home } from 'lucide-react';`;
const newImports = `import { Send, Mic, Sparkles, Loader2, MapPin, Calendar as CalendarIcon, Users, Plane, Car, Heart, Zap, ArrowLeft, ArrowRight, Check } from 'lucide-react';`;
content = content.replace(importsToReplace, newImports);

const stateToReplace = `const [mode, setMode] = useState<'form' | 'chat'>('form');`;
const newState = `const [mode, setMode] = useState<'form' | 'chat'>('form');
  const [step, setStep] = useState(1);`;
content = content.replace(stateToReplace, newState);

const formUIToReplace = `      {mode === 'form' ? (
        <div className="flex-1 overflow-y-auto rounded-[32px] bg-[#110E18] border border-white/5 shadow-2xl p-8 relative scrollbar-hide">
          <div className="absolute right-0 top-0 h-full w-[40%] bg-[url('/toji-bg.png')] bg-cover bg-[center_top] mix-blend-lighten opacity-10 pointer-events-none [mask-image:linear-gradient(to_left,black_20%,transparent)] fixed" />
          
          <div className="max-w-3xl mx-auto space-y-12 pb-20 relative z-10">
            
            {/* Destinations */}
            <section className="space-y-6">`;

const newFormUI = `      {mode === 'form' ? (
        <div className="flex-1 overflow-y-auto rounded-[32px] bg-[#110E18] border border-white/5 shadow-2xl p-8 relative scrollbar-hide">
          <div className="absolute right-0 top-0 h-full w-[40%] bg-[url('/toji-bg.png')] bg-cover bg-[center_top] mix-blend-lighten opacity-10 pointer-events-none [mask-image:linear-gradient(to_left,black_20%,transparent)] fixed" />
          
          <div className="max-w-3xl mx-auto pb-20 relative z-10">
            
            <div className="mb-10">
              <button onClick={() => window.dispatchEvent(new CustomEvent('navigate', { detail: 'Dashboard' }))} className="flex items-center gap-2 text-slate-400 hover:text-white mb-6 text-sm font-medium transition-colors">
                <ArrowLeft size={16} /> Back to Dashboard
              </button>
              <h2 className="text-4xl font-bold text-white mb-3 tracking-tight">Plan Your Adventure</h2>
              <p className="text-slate-400 text-sm mb-6">Step {step} of 5 - Let's create your perfect trip</p>
              <div className="flex gap-2">
                {[1, 2, 3, 4, 5].map(i => (
                  <div key={i} className={\`h-1 flex-1 rounded-full \${step >= i ? 'bg-violet-500 shadow-[0_0_10px_rgba(139,92,246,0.5)]' : 'bg-white/10'}\`} />
                ))}
              </div>
            </div>

            {/* Destinations */}
            {step === 1 && (
            <section className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">`;
content = content.replace(formUIToReplace, newFormUI);

content = content.replace(
  `            {/* Logistics */}\n            <section className="space-y-8">`,
  `            </section>\n            )}\n\n            {/* Logistics */}\n            {step === 2 && (\n            <section className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">`
);

content = content.replace(
  `            {/* Interests */}\n            <section className="space-y-6 bg-[#161320]/50 p-8 rounded-3xl border border-white/5">`,
  `            </section>\n            )}\n\n            {/* Interests */}\n            {step === 3 && (\n            <section className="space-y-6 bg-[#161320]/50 p-8 rounded-3xl border border-white/5 animate-in fade-in slide-in-from-bottom-4 duration-500">`
);

content = content.replace(
  `            {/* Travel Style */}\n            <section className="space-y-8">`,
  `            </section>\n            )}\n\n            {/* Travel Style */}\n            {step === 4 && (\n            <section className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">`
);

const buildButtonToReplace = `            <div className="pt-8 flex justify-center">
              <button 
                onClick={startPlanning}
                disabled={!formData.destination || !formData.origin}
                className="bg-gradient-to-r from-[#4C248A] to-[#2D1B4E] hover:from-[#5b2bae] hover:to-[#382260] text-white px-12 py-4 rounded-full font-bold text-lg transition-all shadow-[0_0_30px_rgba(124,58,237,0.3)] disabled:opacity-50 flex items-center gap-2"
              >
                <Sparkles size={20} /> Build My Itinerary
              </button>
            </div>`;

const newNavButtons = `            </section>
            )}

            {/* Review & Build */}
            {step === 5 && (
            <section className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
              <div className="bg-[#1A1625] rounded-3xl p-8 border border-white/5 space-y-6">
                <h3 className="text-2xl font-bold text-white mb-4">Review Your Trip</h3>
                
                <div className="grid grid-cols-2 gap-6 text-sm">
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
                  className="bg-gradient-to-r from-[#4C248A] to-[#2D1B4E] hover:from-[#5b2bae] hover:to-[#382260] text-white px-12 py-4 rounded-full font-bold text-lg transition-all shadow-[0_0_30px_rgba(124,58,237,0.3)] disabled:opacity-50 flex items-center gap-2"
                >
                  <Sparkles size={20} /> Build My Itinerary
                </button>
              </div>
            </section>
            )}

            {/* Navigation Buttons */}
            <div className="flex justify-between mt-12 pt-8 border-t border-white/5">
              <button 
                onClick={() => setStep(Math.max(1, step - 1))}
                className={\`flex items-center gap-2 px-6 py-3 rounded-xl font-medium transition-colors \${step === 1 ? 'opacity-0 pointer-events-none' : 'bg-white/5 text-slate-300 hover:bg-white/10 hover:text-white'}\`}
              >
                <ArrowLeft size={18} /> Back
              </button>
              
              {step < 5 && (
                <button 
                  onClick={() => setStep(Math.min(5, step + 1))}
                  className="flex items-center gap-2 bg-violet-600 hover:bg-violet-500 text-white px-8 py-3 rounded-xl font-medium transition-all shadow-[0_0_15px_rgba(124,58,237,0.3)]"
                >
                  Next Step <ArrowRight size={18} />
                </button>
              )}
            </div>`;

content = content.replace(buildButtonToReplace, newNavButtons);

fs.writeFileSync('src/pages/AITripPlanner.tsx', content);
