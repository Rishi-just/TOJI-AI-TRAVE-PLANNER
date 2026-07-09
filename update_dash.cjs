const fs = require('fs');
let content = fs.readFileSync('src/pages/Dashboard.tsx', 'utf8');

// Remove chat state
content = content.replace(/const \[chatInput, setChatInput\] = useState\(''\);\s*const \[messages, setMessages\] = useState<\{sender: 'user'\|'assistant', text: string\}\[\]>\(\[\]\);\s*const \[isTyping, setIsTyping\] = useState\(false\);\s*const handleSendMessage = async \(\) => \{[\s\S]*?\} finally \{\s*setIsTyping\(false\);\s*\}\s*\};\s*/, '');

// Update Start Planning button
content = content.replace(
  /<button className="flex items-center gap-2 bg-gradient-to-r from-\[#4C248A\] to-\[#2D1B4E\].*?>[\s\S]*?<\/button>/,
  `<button onClick={() => window.dispatchEvent(new CustomEvent('navigate', { detail: 'AI Trip Planner' }))} className="flex items-center gap-2 bg-gradient-to-r from-[#4C248A] to-[#2D1B4E] hover:from-[#5b2bae] hover:to-[#382260] text-violet-100 px-6 py-3 rounded-xl font-medium transition-all shadow-[0_0_20px_rgba(124,58,237,0.2)] border border-violet-500/30">
                <Sparkles size={18} className="text-violet-300" />
                Start Planning
              </button>`
);

// Remove Chat UI
content = content.replace(/<div className="relative z-10 w-full max-w-2xl mt-8 flex flex-col gap-4">[\s\S]*?<\/div>\s*<\/div>\s*<\/section>/, '</div>\n        </section>');

fs.writeFileSync('src/pages/Dashboard.tsx', content);
