import React, { useState, useEffect } from 'react';
import { 
  Briefcase, 
  Loader2, 
  Sparkles, 
  Check, 
  Plus, 
  Trash2, 
  RotateCcw,
  Shirt,
  Smartphone,
  HeartPulse,
  FileText,
  Compass,
  CheckCircle2,
  ListTodo,
  FileSearch,
  CheckSquare,
  Square
} from 'lucide-react';
import Markdown from 'react-markdown';

interface PackingItem {
  id: string;
  name: string;
  quantity?: string;
  notes?: string;
  packed: boolean;
}

interface PackingCategory {
  category: string;
  items: PackingItem[];
}

function getCategoryIcon(name: string) {
  const lower = name.toLowerCase();
  if (lower.includes('cloth') || lower.includes('wear') || lower.includes('footwear') || lower.includes('shoe') || lower.includes('socks')) {
    return <Shirt className="text-pink-400" size={20} />;
  }
  if (lower.includes('tech') || lower.includes('electronic') || lower.includes('device') || lower.includes('charger') || lower.includes('adapter')) {
    return <Smartphone className="text-cyan-400" size={20} />;
  }
  if (lower.includes('health') || lower.includes('med') || lower.includes('first aid') || lower.includes('pill') || lower.includes('remed')) {
    return <HeartPulse className="text-rose-400" size={20} />;
  }
  if (lower.includes('doc') || lower.includes('ticket') || lower.includes('passport') || lower.includes('ident') || lower.includes('money') || lower.includes('cash') || lower.includes('card')) {
    return <FileText className="text-amber-400" size={20} />;
  }
  if (lower.includes('toilet') || lower.includes('personal') || lower.includes('hygiene') || lower.includes('care') || lower.includes('wash') || lower.includes('sunscreen')) {
    return <Sparkles className="text-emerald-400" size={20} />;
  }
  if (lower.includes('weather') || lower.includes('monsoon') || lower.includes('rain') || lower.includes('umbrella') || lower.includes('gear')) {
    return <Compass className="text-violet-400" size={20} />;
  }
  return <Briefcase className="text-indigo-400" size={20} />;
}

function parsePackingSuggestions(rawText: string): PackingCategory[] {
  if (!rawText) return [];
  
  // 1. Try to parse as JSON first (handles raw JSON or JSON inside ```json blocks)
  try {
    let cleanJson = rawText.trim();
    if (cleanJson.includes('```json')) {
      cleanJson = cleanJson.split('```json')[1].split('```')[0].trim();
    } else if (cleanJson.includes('```')) {
      cleanJson = cleanJson.split('```')[1].split('```')[0].trim();
    }
    const parsed = JSON.parse(cleanJson);
    if (Array.isArray(parsed)) {
      return parsed.map((cat: any, cIdx: number) => ({
        category: cat.category || cat.title || `Category ${cIdx + 1}`,
        items: (cat.items || []).map((item: any, iIdx: number) => ({
          id: `${cIdx}-${iIdx}-${item.name || item}-${Date.now()}`,
          name: item.name || item,
          quantity: item.quantity || item.qty || '',
          notes: item.notes || item.description || item.note || '',
          packed: false
        }))
      }));
    }
  } catch (e) {
    // Not valid JSON, proceed to Markdown parsing
     // ("Not JSON, parsing as markdown");
  }

  // 2. Fallback: Parse markdown text line by line
  const categories: PackingCategory[] = [];
  const lines = rawText.split('\n');
  let currentCategory: PackingCategory | null = null;

  for (let line of lines) {
    const trimmed = line.trim();
    if (!trimmed) continue;

    // Check for Category headers (e.g., ### **1. Clothing**, ## Category, etc.)
    if (trimmed.startsWith('#')) {
      // Clean up markdown header syntax
      const name = trimmed.replace(/^#+\s*/, '')
                         .replace(/\*\*+/g, '') // remove bold markers
                         .replace(/^\d+[\s.)]*/, '') // remove numbers like "1." or "1)"
                         .trim();
      
      if (name && !name.toLowerCase().includes('packing list') && !name.toLowerCase().includes('overview')) {
        currentCategory = { category: name, items: [] };
        categories.push(currentCategory);
      }
    } 
    // Check for list items (e.g., * **Tops:** ... or - item)
    else if (trimmed.startsWith('*') || trimmed.startsWith('-') || trimmed.match(/^\d+\.\s/)) {
      if (!currentCategory) {
        currentCategory = { category: "General Essentials", items: [] };
        categories.push(currentCategory);
      }

      // Clean list bullet prefix
      let itemText = trimmed.replace(/^[*-\d.]+\s*/, '').trim();
      
      // Try to separate bold name and details
      let name = itemText;
      let notes = '';
      let quantity = '';

      // e.g., **Tops:** 5-6 lightweight t-shirts (breathable)
      // or **Trousers/Pants (3–4):** Breathable, dark colors
      const boldMatch = itemText.match(/^\*\*([^*:]+)(?:\(([^)]+)\))?\s*:\*\*\s*(.*)/);
      const boldMatchSimple = itemText.match(/^\*\*([^*]+)\*\*\s*(.*)/);

      if (boldMatch) {
        name = boldMatch[1].trim();
        quantity = boldMatch[2] ? boldMatch[2].trim() : '';
        notes = boldMatch[3].trim();
      } else if (boldMatchSimple) {
        name = boldMatchSimple[1].replace(/:$/, '').trim();
        notes = boldMatchSimple[2].trim();
        
        // Try to extract quantity from name if it has parentheses, e.g. "Trousers/Pants (3-4)"
        const qtyMatch = name.match(/\(([^)]+)\)$/);
        if (qtyMatch) {
          quantity = qtyMatch[1];
          name = name.replace(/\s*\([^)]+\)$/, '').trim();
        }
      }

      if (name) {
        currentCategory.items.push({
          id: `${categories.length}-${currentCategory.items.length}-${name}`,
          name,
          quantity,
          notes,
          packed: false
        });
      }
    }
  }

  return categories.filter(cat => cat.items.length > 0);
}

export default function PackingSuggestions() {
  const [plannedTrip, setPlannedTrip] = useState<any>(null);
  const [packingList, setPackingList] = useState<string>('');
  const [structuredList, setStructuredList] = useState<PackingCategory[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [activeTab, setActiveTab] = useState<'cards' | 'markdown'>('cards');
  const [newItemName, setNewItemName] = useState<{ [catIdx: number]: string }>({});
  
  useEffect(() => {
    const tripStr = localStorage.getItem('planned_trip');
    if (tripStr) {
      try { 
        const trip = JSON.parse(tripStr);
        setPlannedTrip(trip);
        
        // Load saved lists
        const savedList = localStorage.getItem(`packing_list_${trip.destination}`);
        if (savedList) {
          setPackingList(savedList);
        }

        const savedStructured = localStorage.getItem(`packing_list_structured_${trip.destination}`);
        if (savedStructured) {
          setStructuredList(JSON.parse(savedStructured));
        } else if (savedList) {
          const parsed = parsePackingSuggestions(savedList);
          setStructuredList(parsed);
          localStorage.setItem(`packing_list_structured_${trip.destination}`, JSON.stringify(parsed));
        }
      } catch (e) {}
    }
  }, []);

  const generatePackingList = async () => {
    if (!plannedTrip) return;
    setIsLoading(true);
    setError('');
    
    const promptText = `Generate a highly structured and comprehensive packing list for a trip to ${plannedTrip.destination} from ${plannedTrip.startDate || 'unknown'} to ${plannedTrip.endDate || 'unknown'} for ${plannedTrip.travelers || 1} traveler(s).
Consider the typical weather conditions during this time, local traditions, culture, and any specific dress codes (e.g., modest clothing for religious sites).
Also consider the travel style: ${plannedTrip.travelStyle || 'general'} and interests: ${(plannedTrip.interests || []).join(', ')}.

IMPORTANT: You must return the packing list as a valid JSON array of category objects, with NO additional text or markdown formatting outside of the JSON block. Each category object must have the following structure:
[
  {
    "category": "Category Name (e.g., Clothing, Toiletries, Electronics, Documents, Cultural/Weather Specific)",
    "items": [
      {
        "name": "Item Name (e.g., Lightweight T-Shirts)",
        "quantity": "Quantity/Specification (e.g., 5-6 or 1 unit)",
        "notes": "Context/Advice (e.g., breathable cotton, cover shoulders to respect local customs)"
      }
    ]
  }
]
Please generate at least 5-6 categories, highly customized for this destination. Return ONLY the JSON representation.`;

    const messages = [{ sender: 'user', text: promptText }];

    try {
      const response = await fetch('/api/chat/general', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages, lowLatency: true })
      });
      const data = await response.json();
      if (data.reply) {
        setPackingList(data.reply);
        localStorage.setItem(`packing_list_${plannedTrip.destination}`, data.reply);
        
        const parsed = parsePackingSuggestions(data.reply);
        setStructuredList(parsed);
        localStorage.setItem(`packing_list_structured_${plannedTrip.destination}`, JSON.stringify(parsed));
      } else {
        setError('Failed to generate packing list.');
      }
    } catch (e) {
      console.error(e);
      setError("Network error. We'll plan this later.");
    } finally {
      setIsLoading(false);
    }
  };

  const togglePacked = (catIndex: number, itemIndex: number) => {
    if (structuredList.length === 0) return;
    const newList = [...structuredList];
    newList[catIndex].items[itemIndex].packed = !newList[catIndex].items[itemIndex].packed;
    setStructuredList(newList);
    localStorage.setItem(`packing_list_structured_${plannedTrip.destination}`, JSON.stringify(newList));
  };

  const addCustomItem = (catIndex: number) => {
    const name = newItemName[catIndex]?.trim();
    if (!name || structuredList.length === 0) return;

    const newList = [...structuredList];
    newList[catIndex].items.push({
      id: `${catIndex}-${newList[catIndex].items.length}-${Date.now()}`,
      name,
      quantity: '1',
      notes: 'Custom item added by you',
      packed: false
    });

    setStructuredList(newList);
    localStorage.setItem(`packing_list_structured_${plannedTrip.destination}`, JSON.stringify(newList));
    setNewItemName(prev => ({ ...prev, [catIndex]: '' }));
  };

  const deleteItem = (catIndex: number, itemIndex: number) => {
    if (structuredList.length === 0) return;
    const newList = [...structuredList];
    newList[catIndex].items.splice(itemIndex, 1);
    setStructuredList(newList);
    localStorage.setItem(`packing_list_structured_${plannedTrip.destination}`, JSON.stringify(newList));
  };

  const packAllInCategory = (catIndex: number) => {
    if (structuredList.length === 0) return;
    const newList = [...structuredList];
    newList[catIndex].items.forEach(item => item.packed = true);
    setStructuredList(newList);
    localStorage.setItem(`packing_list_structured_${plannedTrip.destination}`, JSON.stringify(newList));
  };

  const resetCategory = (catIndex: number) => {
    if (structuredList.length === 0) return;
    const newList = [...structuredList];
    newList[catIndex].items.forEach(item => item.packed = false);
    setStructuredList(newList);
    localStorage.setItem(`packing_list_structured_${plannedTrip.destination}`, JSON.stringify(newList));
  };

  const resetAllItems = () => {
    if (structuredList.length === 0) return;
    const newList = structuredList.map(cat => ({
      ...cat,
      items: cat.items.map(item => ({ ...item, packed: false }))
    }));
    setStructuredList(newList);
    localStorage.setItem(`packing_list_structured_${plannedTrip.destination}`, JSON.stringify(newList));
  };

  // Calculate stats
  const totalItemsCount = structuredList.reduce((acc, cat) => acc + cat.items.length, 0);
  const packedItemsCount = structuredList.reduce((acc, cat) => acc + cat.items.filter(i => i.packed).length, 0);
  const progressPercent = totalItemsCount > 0 ? Math.round((packedItemsCount / totalItemsCount) * 100) : 0;

  return (
    <main className="flex-1 flex flex-col p-8 z-10 overflow-hidden h-screen relative">
      <header className="mb-6 shrink-0 flex flex-col md:flex-row justify-between items-start md:items-end gap-4">
        <div>
          <h2 className="text-3xl font-bold text-white tracking-tight">Packing Assistant</h2>
          <p className="text-slate-400 text-sm mt-1">Smart interactive checklist tailored to your destination.</p>
        </div>
        
        {structuredList.length > 0 && (
          <button 
            onClick={resetAllItems}
            className="flex items-center gap-2 px-4 py-2 text-xs font-semibold text-slate-300 hover:text-white bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl transition-all"
          >
            <RotateCcw size={14} /> Unpack All Items
          </button>
        )}
      </header>

      <div className="flex-1 overflow-y-auto rounded-[32px] bg-[#110E18] border border-white/5 shadow-2xl p-6 md:p-10 relative scrollbar-hide">
        {!plannedTrip ? (
          <div className="flex flex-col items-center justify-center h-full text-center">
            <Briefcase size={48} className="text-slate-700 mb-4" />
            <p className="text-slate-400 text-lg">No trip planned yet.</p>
            <p className="text-slate-500 text-sm mt-2">Head over to the AI Trip Planner to get started.</p>
          </div>
        ) : (
          <div className="max-w-5xl mx-auto h-full flex flex-col">
            
            {/* Header info card */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 shrink-0 bg-[#1A1625]/90 p-6 rounded-3xl border border-white/5 gap-4 shadow-lg">
              <div>
                <h3 className="text-xl font-bold text-white flex items-center gap-2">
                  <Briefcase className="text-violet-400 animate-pulse" size={24} />
                  Trip to {plannedTrip.destination}
                </h3>
                <p className="text-sm text-slate-400 mt-1">
                  {plannedTrip.startDate} {plannedTrip.endDate ? `to ${plannedTrip.endDate}` : ''}
                </p>
              </div>
              <button
                onClick={generatePackingList}
                disabled={isLoading}
                className="flex items-center gap-2 bg-violet-600 hover:bg-violet-700 text-white px-5 py-3 rounded-2xl text-sm font-bold transition-all disabled:opacity-50 shadow-lg shadow-violet-900/20 whitespace-nowrap cursor-pointer hover:scale-[1.02] active:scale-[0.98]"
              >
                {isLoading ? <Loader2 size={18} className="animate-spin" /> : <Sparkles size={18} />}
                {packingList ? 'Regenerate List' : 'Generate List'}
              </button>
            </div>
            
            {error && (
              <div className="mb-6 p-4 bg-rose-500/10 border border-rose-500/20 rounded-2xl text-rose-400 text-sm shrink-0">
                {error}
              </div>
            )}

            {isLoading && (
              <div className="flex flex-col items-center justify-center py-20 shrink-0">
                <Loader2 size={40} className="animate-spin text-violet-500 mb-4" />
                <p className="text-slate-400 animate-pulse text-center">Formulating highly personalized packing categories for {plannedTrip.destination}...</p>
              </div>
            )}

            {!isLoading && structuredList.length > 0 && (
              <div className="flex-1 flex flex-col min-h-0">
                
                {/* Stats & Tabs switcher */}
                <div className="bg-[#151221] border border-white/5 p-4 rounded-3xl mb-6 shrink-0 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="flex-1 max-w-md">
                    <div className="flex justify-between text-xs font-bold text-slate-300 mb-1.5">
                      <span className="flex items-center gap-1.5">
                        <CheckCircle2 size={14} className="text-emerald-400" />
                        Overall Packing Progress
                      </span>
                      <span>{packedItemsCount} of {totalItemsCount} packed ({progressPercent}%)</span>
                    </div>
                    <div className="w-full h-2 bg-black/40 rounded-full overflow-hidden border border-white/5">
                      <div 
                        className="h-full bg-gradient-to-r from-violet-500 to-emerald-400 transition-all duration-500 rounded-full"
                        style={{ width: `${progressPercent}%` }}
                      />
                    </div>
                  </div>

                  <div className="flex bg-black/40 p-1 rounded-2xl border border-white/5 self-start sm:self-center">
                    <button
                      onClick={() => setActiveTab('cards')}
                      className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold transition-all ${activeTab === 'cards' ? 'bg-violet-600 text-white shadow-md' : 'text-slate-400 hover:text-white'}`}
                    >
                      <ListTodo size={14} /> Interactive Checklist
                    </button>
                    <button
                      onClick={() => setActiveTab('markdown')}
                      className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold transition-all ${activeTab === 'markdown' ? 'bg-violet-600 text-white shadow-md' : 'text-slate-400 hover:text-white'}`}
                    >
                      <FileSearch size={14} /> Raw Guidance
                    </button>
                  </div>
                </div>

                {/* Main Tab Contents */}
                {activeTab === 'cards' ? (
                  <div className="flex-1 overflow-y-auto pr-1 space-y-6 pb-20 scrollbar-hide">
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                      {structuredList.map((cat, catIdx) => {
                        const catTotal = cat.items.length;
                        const catPacked = cat.items.filter(i => i.packed).length;
                        const catPercent = catTotal > 0 ? Math.round((catPacked / catTotal) * 100) : 0;

                        return (
                          <div 
                            key={catIdx} 
                            className="bg-[#1A1625]/80 border border-white/5 rounded-3xl p-6 shadow-xl flex flex-col"
                          >
                            {/* Card Category Header */}
                            <div className="flex items-start justify-between mb-4">
                              <div className="flex items-center gap-3">
                                <div className="w-10 h-10 rounded-2xl bg-black/40 border border-white/5 flex items-center justify-center">
                                  {getCategoryIcon(cat.category)}
                                </div>
                                <div>
                                  <h4 className="text-base font-bold text-white tracking-wide">{cat.category}</h4>
                                  <span className="text-xs text-slate-400">{catPacked} of {catTotal} items packed</span>
                                </div>
                              </div>

                              <div className="flex items-center gap-1.5">
                                <button
                                  onClick={() => packAllInCategory(catIdx)}
                                  className="text-[10px] font-bold text-slate-400 hover:text-emerald-400 transition-colors px-2 py-1 rounded bg-black/20 border border-white/5"
                                  title="Mark all as packed"
                                >
                                  All
                                </button>
                                <button
                                  onClick={() => resetCategory(catIdx)}
                                  className="text-[10px] font-bold text-slate-400 hover:text-rose-400 transition-colors px-2 py-1 rounded bg-black/20 border border-white/5"
                                  title="Reset category"
                                >
                                  Clear
                                </button>
                              </div>
                            </div>

                            {/* Category Progress Bar */}
                            <div className="w-full h-1 bg-black/30 rounded-full overflow-hidden mb-5">
                              <div 
                                className="h-full bg-violet-500 transition-all duration-300"
                                style={{ width: `${catPercent}%` }}
                              />
                            </div>

                            {/* Item Checklist */}
                            <div className="flex-1 space-y-2.5 min-h-0">
                              {cat.items.map((item, itemIdx) => (
                                <div 
                                  key={item.id}
                                  onClick={() => togglePacked(catIdx, itemIdx)}
                                  className={`group flex items-center justify-between p-3.5 rounded-2xl border transition-all cursor-pointer select-none ${item.packed ? 'bg-black/20 border-emerald-500/10 opacity-60' : 'bg-[#151221] border-white/5 hover:border-white/10 hover:bg-[#1f1a30]'}`}
                                >
                                  <div className="flex items-start gap-3 flex-1 min-w-0">
                                    <div className="mt-0.5 shrink-0 transition-transform active:scale-95">
                                      {item.packed ? (
                                        <CheckSquare className="text-emerald-400" size={19} />
                                      ) : (
                                        <Square className="text-slate-500 group-hover:text-slate-400" size={19} />
                                      )}
                                    </div>
                                    <div className="min-w-0 flex-1">
                                      <div className="flex items-baseline gap-2 flex-wrap">
                                        <span className={`text-sm font-semibold tracking-wide ${item.packed ? 'text-slate-400 line-through' : 'text-slate-200'}`}>
                                          {item.name}
                                        </span>
                                        {item.quantity && (
                                          <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-black/40 text-violet-300 border border-violet-500/10">
                                            {item.quantity}
                                          </span>
                                        )}
                                      </div>
                                      {item.notes && (
                                        <p className="text-xs text-slate-400 mt-0.5 leading-relaxed truncate group-hover:text-clip group-hover:whitespace-normal">
                                          {item.notes}
                                        </p>
                                      )}
                                    </div>
                                  </div>

                                  <button
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      deleteItem(catIdx, itemIdx);
                                    }}
                                    className="opacity-0 group-hover:opacity-100 p-1.5 text-slate-500 hover:text-rose-400 transition-all rounded-lg hover:bg-rose-500/10 ml-2"
                                    title="Delete item"
                                  >
                                    <Trash2 size={14} />
                                  </button>
                                </div>
                              ))}
                            </div>

                            {/* Add custom item form */}
                            <div className="mt-5 pt-4 border-t border-white/5 flex gap-2">
                              <input 
                                type="text"
                                placeholder="Add custom item..."
                                value={newItemName[catIdx] || ''}
                                onChange={e => setNewItemName(prev => ({ ...prev, [catIdx]: e.target.value }))}
                                onKeyDown={e => {
                                  if (e.key === 'Enter') addCustomItem(catIdx);
                                }}
                                className="flex-1 bg-black/40 border border-white/5 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-violet-500 transition-colors"
                              />
                              <button
                                onClick={() => addCustomItem(catIdx)}
                                className="bg-violet-600 hover:bg-violet-700 text-white p-2 rounded-xl transition-all"
                              >
                                <Plus size={14} />
                              </button>
                            </div>

                          </div>
                        );
                      })}
                    </div>
                  </div>
                ) : (
                  <div className="flex-1 overflow-y-auto pr-1 pb-20">
                    <div className="prose prose-invert prose-violet max-w-none bg-[#1A1625] p-8 rounded-3xl border border-white/5 shadow-inner">
                      <div className="markdown-body">
                        <Markdown>{packingList}</Markdown>
                      </div>
                    </div>
                  </div>
                )}

              </div>
            )}

            {!packingList && !isLoading && (
              <div className="flex flex-col items-center justify-center py-20 opacity-50 shrink-0">
                <Briefcase size={64} className="text-slate-600 mb-6" />
                <p className="text-slate-400 text-center max-w-md">
                  Click 'Generate List' to get an interactive, custom packing checklist based on local weather, cultural requirements, and travel conditions for your trip to {plannedTrip.destination}.
                </p>
              </div>
            )}

          </div>
        )}
      </div>
    </main>
  );
}

