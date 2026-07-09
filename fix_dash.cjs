const fs = require('fs');
let content = fs.readFileSync('src/pages/Dashboard.tsx', 'utf8');

content = content.replace(
`            <div>
              <button onClick={() => window.dispatchEvent(new CustomEvent('navigate', { detail: 'AI Trip Planner' }))} className="flex items-center gap-2 bg-gradient-to-r from-[#4C248A] to-[#2D1B4E] hover:from-[#5b2bae] hover:to-[#382260] text-violet-100 px-6 py-3 rounded-xl font-medium transition-all shadow-[0_0_20px_rgba(124,58,237,0.2)] border border-violet-500/30">
                <Sparkles size={18} className="text-violet-300" />
                Start Planning
              </button>
            </div>
          </div>
          </div>
        </section>`,
`            <div>
              <button onClick={() => window.dispatchEvent(new CustomEvent('navigate', { detail: 'AI Trip Planner' }))} className="flex items-center gap-2 bg-gradient-to-r from-[#4C248A] to-[#2D1B4E] hover:from-[#5b2bae] hover:to-[#382260] text-violet-100 px-6 py-3 rounded-xl font-medium transition-all shadow-[0_0_20px_rgba(124,58,237,0.2)] border border-violet-500/30">
                <Sparkles size={18} className="text-violet-300" />
                Start Planning
              </button>
            </div>
          </div>
        </section>`
);

fs.writeFileSync('src/pages/Dashboard.tsx', content);
