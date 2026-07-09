import React, { useState, useEffect, useRef } from 'react';
import { 
  DollarSign, 
  TrendingDown, 
  TrendingUp, 
  Plus, 
  Edit2, 
  Check, 
  X, 
  Trash2, 
  Sparkles, 
  Loader2, 
  Utensils, 
  Plane, 
  Hotel, 
  Ticket,
  Coins,
  ArrowLeftRight,
  Info,
  RefreshCw
} from 'lucide-react';
import { formatCurrency as formatCurrencyUtil, getCurrencyScale } from '../utils/currency';
import { useFirebase } from '../context/FirebaseContext';
import { saveEntity } from '../lib/firebase';

type Expense = {
  id: string;
  name: string;
  amount: number;
  category: string;
  date: string;
};

const getHeuristicCategory = (name: string): string | null => {
  const normalized = name.toLowerCase().trim();
  if (!normalized) return null;

  // Food
  const foodKeywords = [
    'dinner', 'lunch', 'breakfast', 'food', 'meal', 'cafe', 'restaurant', 'burger', 
    'pizza', 'coffee', 'sushi', 'bar', 'drink', 'beer', 'wine', 'grocery', 'snacks', 
    'street food', 'eating', 'buffet', 'bakery', 'starbucks', 'tea', 'dining', 
    'cafeteria', 'dessert', 'ice cream', 'mcdonald', 'kfc', 'subway', 'ramen'
  ];
  // Travel
  const travelKeywords = [
    'flight', 'train', 'bus', 'taxi', 'uber', 'transport', 'metro', 'ticket', 
    'subway', 'ferry', 'fuel', 'gas', 'car rental', 'rental', 'driver', 'tickets', 
    'airfare', 'travel', 'cab', 'parking', 'airline', 'transit', 'locomotive', 
    'railway', 'airplane', 'fare', 'toll'
  ];
  // Accommodation
  const accommodationKeywords = [
    'hotel', 'hostel', 'airbnb', 'stay', 'resort', 'lodge', 'room', 'booking', 
    'accommodation', 'villa', 'motel', 'guesthouse', 'check-in', 'checkout', 'inn', 
    'apartment', 'homestay', 'camp', 'camping', 'glamping', 'bed and breakfast'
  ];
  // Activities
  const activitiesKeywords = [
    'museum', 'tour', 'entry', 'fee', 'sightseeing', 'activity', 'guide', 
    'attraction', 'diving', 'hiking', 'snorkeling', 'exhibition', 'show', 'theater', 
    'concert', 'disney', 'park', 'pass', 'adventure', 'skydive', 'safari', 'event', 
    'excursion', 'cruise', 'climbing', 'experience', 'kayaking', 'festival'
  ];

  for (const kw of foodKeywords) {
    if (normalized.includes(kw)) return 'Food';
  }
  for (const kw of travelKeywords) {
    if (normalized.includes(kw)) return 'Travel';
  }
  for (const kw of accommodationKeywords) {
    if (normalized.includes(kw)) return 'Accommodation';
  }
  for (const kw of activitiesKeywords) {
    if (normalized.includes(kw)) return 'Activities';
  }

  return null;
};

const getCategoryIcon = (category: string) => {
  switch (category) {
    case 'Food':
      return <Utensils size={18} className="text-amber-400" />;
    case 'Travel':
      return <Plane size={18} className="text-sky-400" />;
    case 'Accommodation':
      return <Hotel size={18} className="text-emerald-400" />;
    case 'Activities':
      return <Ticket size={18} className="text-violet-400" />;
    default:
      return <DollarSign size={18} className="text-slate-400" />;
  }
};

const getCategoryBg = (category: string) => {
  switch (category) {
    case 'Food':
      return 'bg-amber-500/10 border-amber-500/20';
    case 'Travel':
      return 'bg-sky-500/10 border-sky-500/20';
    case 'Accommodation':
      return 'bg-emerald-500/10 border-emerald-500/20';
    case 'Activities':
      return 'bg-violet-500/10 border-violet-500/20';
    default:
      return 'bg-slate-500/10 border-slate-500/20';
  }
};


export default function BudgetPlanner() {
  const { user } = useFirebase();
  const [plannedTrip, setPlannedTrip] = useState<any>(null);

  useEffect(() => {
    const handleSync = () => {
      const tripStr = localStorage.getItem('planned_trip');
      if (tripStr) {
        try {
          const trip = JSON.parse(tripStr);
          setPlannedTrip(trip);
          if (trip.budget !== undefined && trip.budget !== null && Number(trip.budget) > 0) {
            setTotalBudget(Number(trip.budget));
            setTempBudget(trip.budget.toString());
          } else {
            const saved = localStorage.getItem('budget_total');
            if (saved !== null) {
              setTotalBudget(parseFloat(saved));
              setTempBudget(saved);
            }
          }
        } catch (e) {}
      } else {
        setPlannedTrip(null);
      }

      const savedExpenses = localStorage.getItem('budget_expenses');
      if (savedExpenses) {
        try {
          setExpenses(JSON.parse(savedExpenses));
        } catch (e) {}
      } else {
        setExpenses([]);
      }

      const savedBudget = localStorage.getItem('budget_total');
      if (savedBudget !== null) {
        setTotalBudget(parseFloat(savedBudget));
        setTempBudget(savedBudget);
      }
    };

    handleSync();

    window.addEventListener('local-storage-sync', handleSync);
    return () => window.removeEventListener('local-storage-sync', handleSync);
  }, []);

  // Real-time Currency Converter States
  const destCurrency = plannedTrip?.currencyCode || 'INR';
  const [baseCurrency, setBaseCurrency] = useState('USD');
  const [baseAmount, setBaseAmount] = useState('100');
  const [destAmount, setDestAmount] = useState('');
  const [rates, setRates] = useState<Record<string, number>>({});
  const [loadingRates, setLoadingRates] = useState(false);
  const [rateError, setRateError] = useState<string | null>(null);
  const [lastUpdated, setLastUpdated] = useState<string | null>(null);

  // Initialize base currency smart based on destination currency
  useEffect(() => {
    if (destCurrency) {
      if (destCurrency === 'USD') {
        setBaseCurrency('EUR');
      } else {
        setBaseCurrency('USD');
      }
    }
  }, [destCurrency]);

  const fetchExchangeRates = async (base: string) => {
    if (!base) return;
    setLoadingRates(true);
    setRateError(null);
    try {
      const res = await fetch(`https://open.er-api.com/v6/latest/${base}`);
      if (!res.ok) throw new Error('Failed to fetch exchange rates');
      const data = await res.json();
      if (data.result === 'success' && data.rates) {
        setRates(data.rates);
        setLastUpdated(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
        
        // Update destination amount based on new rate
        const rate = data.rates[destCurrency];
        if (rate) {
          const val = parseFloat(baseAmount);
          if (!isNaN(val)) {
            setDestAmount((val * rate).toFixed(2));
          }
        }
      } else {
        throw new Error(data['error-type'] || 'Unknown exchange rate error');
      }
    } catch (err: any) {
      console.error('Exchange rate fetch error:', err);
      setRateError('Unable to load live rates. Using offline estimates.');
      
      // Fallback estimates using scale ratio
      const fallbackRates: Record<string, number> = {};
      const baseScale = getCurrencyScale(base);
      const destScale = getCurrencyScale(destCurrency);
      const fallbackRate = destScale / baseScale;
      fallbackRates[destCurrency] = fallbackRate;
      setRates(fallbackRates);
      
      const val = parseFloat(baseAmount);
      if (!isNaN(val)) {
        setDestAmount((val * fallbackRate).toFixed(2));
      }
    } finally {
      setLoadingRates(false);
    }
  };

  useEffect(() => {
    if (baseCurrency) {
      fetchExchangeRates(baseCurrency);
    }
  }, [baseCurrency, destCurrency]);

  const handleBaseAmountChange = (val: string) => {
    setBaseAmount(val);
    const num = parseFloat(val);
    if (isNaN(num)) {
      setDestAmount('');
      return;
    }
    const rate = rates[destCurrency];
    if (rate) {
      setDestAmount((num * rate).toFixed(2));
    } else {
      setDestAmount('');
    }
  };

  const handleDestAmountChange = (val: string) => {
    setDestAmount(val);
    const num = parseFloat(val);
    if (isNaN(num)) {
      setBaseAmount('');
      return;
    }
    const rate = rates[destCurrency];
    if (rate && rate > 0) {
      setBaseAmount((num / rate).toFixed(2));
    } else {
      setBaseAmount('');
    }
  };

  const [totalBudget, setTotalBudget] = useState(() => {
    const saved = localStorage.getItem('budget_total');
    return saved !== null ? parseFloat(saved) : 0;
  });
  const [isEditingBudget, setIsEditingBudget] = useState(false);
  const [tempBudget, setTempBudget] = useState(totalBudget.toString());

  const [isSuggesting, setIsSuggesting] = useState(false);
  const [suggestionResult, setSuggestionResult] = useState<any | null>(null);
  const [showSuggestionModal, setShowSuggestionModal] = useState(false);

  const handleGetAiBudget = async () => {
    if (!plannedTrip) return;
    setIsSuggesting(true);
    try {
      const response = await fetch('/api/budget/suggest', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ trip: plannedTrip })
      });
      if (response.ok) {
        const data = await response.json();
        setSuggestionResult(data);
        setShowSuggestionModal(true);
      }
    } catch (err) {
      console.error('Failed to get AI budget suggestion:', err);
    } finally {
      setIsSuggesting(false);
    }
  };

  const handleApplyAiBudget = () => {
    if (!suggestionResult) return;
    const recommendedBudget = suggestionResult.totalBudget;
    setTotalBudget(recommendedBudget);
    setTempBudget(suggestionResult.suggestionResult || recommendedBudget.toString());
    localStorage.setItem('budget_total', recommendedBudget.toString());
    
    // Sync with planned trip
    if (plannedTrip) {
      const updatedTrip = { ...plannedTrip, budget: recommendedBudget };
      setPlannedTrip(updatedTrip);
      localStorage.setItem('planned_trip', JSON.stringify(updatedTrip));
    }
    setShowSuggestionModal(false);
  };

  const [expenses, setExpenses] = useState<Expense[]>(() => {
    const saved = localStorage.getItem('budget_expenses');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        return [];
      }
    }
    return [];
  });

  const isFirstRenderTotal = useRef(true);
  const isFirstRenderExpenses = useRef(true);

  useEffect(() => {
    if (isFirstRenderTotal.current) {
      isFirstRenderTotal.current = false;
      return;
    }
    localStorage.setItem('budget_total', totalBudget.toString());
    if (plannedTrip) {
      const updatedTrip = { ...plannedTrip, budget: totalBudget };
      saveEntity('planned_trip', updatedTrip, user?.uid);
    }
  }, [totalBudget, user?.uid]);

  useEffect(() => {
    if (isFirstRenderExpenses.current) {
      isFirstRenderExpenses.current = false;
      return;
    }
    saveEntity('budget_expenses', expenses, user?.uid);
  }, [expenses, user?.uid]);

  const [newExpense, setNewExpense] = useState({ name: '', amount: '', category: 'Food' });
  const [isCategoryManuallySelected, setIsCategoryManuallySelected] = useState(false);
  const [isCategorizing, setIsCategorizing] = useState(false);
  const [aiSuggested, setAiSuggested] = useState(false);

  useEffect(() => {
    if (!newExpense.name.trim() || isCategoryManuallySelected) {
      setAiSuggested(false);
      return;
    }

    // Instant local heuristic check first
    const localCat = getHeuristicCategory(newExpense.name);
    if (localCat) {
      setNewExpense(prev => ({ ...prev, category: localCat }));
      setAiSuggested(false);
      return;
    }

    // If local heuristic doesn't match, run Gemini AI categorization after 800ms debounce
    const timer = setTimeout(async () => {
      setIsCategorizing(true);
      try {
        const response = await fetch('/api/expenses/categorize', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ description: newExpense.name })
        });
        if (response.ok) {
          const data = await response.json();
          if (data.category && data.category !== 'Other') {
            setNewExpense(prev => ({ ...prev, category: data.category }));
            setAiSuggested(true);
          } else {
            setNewExpense(prev => ({ ...prev, category: 'Other' }));
            setAiSuggested(false);
          }
        }
      } catch (err) {
        console.error('AI categorization failed:', err);
      } finally {
        setIsCategorizing(false);
      }
    }, 800);

    return () => clearTimeout(timer);
  }, [newExpense.name, isCategoryManuallySelected]);

  const spent = expenses.reduce((acc, exp) => acc + exp.amount, 0);
  const remaining = totalBudget - spent;

  const handleSaveBudget = () => {
    const val = parseFloat(tempBudget);
    if (!isNaN(val) && val >= 0) {
      setTotalBudget(val);
      localStorage.setItem('budget_total', val.toString());
      
      // Sync with planned trip
      if (plannedTrip) {
        const updatedTrip = { ...plannedTrip, budget: val };
        setPlannedTrip(updatedTrip);
        localStorage.setItem('planned_trip', JSON.stringify(updatedTrip));
      }
    } else {
      setTempBudget(totalBudget.toString());
    }
    setIsEditingBudget(false);
  };

  const handleAddExpense = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newExpense.name || !newExpense.amount) return;
    const amount = parseFloat(newExpense.amount);
    if (isNaN(amount) || amount <= 0) return;

    setExpenses([{
      id: Date.now().toString(),
      name: newExpense.name,
      amount,
      category: newExpense.category,
      date: new Date().toISOString()
    }, ...expenses]);

    setNewExpense({ name: '', amount: '', category: 'Food' });
    setIsCategoryManuallySelected(false);
    setAiSuggested(false);
  };

  const handleDeleteExpense = (id: string) => {
    setExpenses(expenses.filter(e => e.id !== id));
  };

  const formatCurrency = (amount: number) => {
    return formatCurrencyUtil(amount, plannedTrip?.currencySymbol || '₹', plannedTrip?.currencyCode || 'INR');
  };

  const CATEGORIES = ["Food", "Travel", "Accommodation", "Activities", "Other"];


  return (
    <main className="flex-1 flex flex-col p-8 z-10 overflow-y-auto">
      <header className="mb-10">
        <h2 className="text-3xl font-bold text-white tracking-tight">Budget Planner</h2>
        <p className="text-slate-400 text-sm mt-1">Every dime accounted for.</p>
      </header>
      {!plannedTrip ? (
        <div className="bg-[#1A1625] border border-white/5 rounded-[24px] p-10 text-center shadow-lg mt-10">
          <p className="text-slate-400">Plan a trip first to start managing your budget.</p>
        </div>
      ) : (
      <>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <div className="bg-[#110E18] border border-white/5 rounded-[24px] p-6 shadow-lg group relative">
          <div className="flex justify-between items-start mb-2">
            <div className="text-sm font-medium text-slate-400">Total Budget</div>
            {!isEditingBudget && (
              <button onClick={() => setIsEditingBudget(true)} className="text-slate-500 hover:text-violet-400 transition-colors opacity-0 group-hover:opacity-100">
                <Edit2 size={16} />
              </button>
            )}
          </div>
          {isEditingBudget ? (
            <div className="flex items-center gap-2 mt-1">
              <span className="text-2xl font-black text-white">{plannedTrip?.currencySymbol || '₹'}</span>
              <input 
                type="number" 
                value={tempBudget}
                onChange={e => setTempBudget(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && handleSaveBudget()}
                className="bg-transparent border-b border-violet-500 text-3xl font-black text-white focus:outline-none w-full"
                autoFocus
              />
              <button onClick={handleSaveBudget} className="text-emerald-400 hover:text-emerald-300">
                <Check size={20} />
              </button>
              <button onClick={() => { setIsEditingBudget(false); setTempBudget(totalBudget.toString()); }} className="text-rose-400 hover:text-rose-300">
                <X size={20} />
              </button>
            </div>
          ) : (
            <div className="flex flex-col gap-1">
              <div className="text-4xl font-black text-white">{formatCurrency(totalBudget)}</div>
              <span className="text-[10px] text-slate-500 uppercase tracking-wider font-semibold mt-1">
                From Trip Planning Form
              </span>
            </div>
          )}
        </div>

        {/* Suggest AI Budget Box */}
        <div className="bg-[#110E18] border border-violet-500/10 hover:border-violet-500/25 rounded-[24px] p-6 shadow-lg flex flex-col justify-between min-h-[140px] group transition-all duration-300 relative overflow-hidden">
          <div className="absolute -right-4 -top-4 w-20 h-20 bg-violet-600/5 rounded-full blur-xl group-hover:bg-violet-600/10 transition-colors" />
          <div className="relative z-10">
            <div className="text-sm font-medium text-slate-400 mb-2 flex items-center gap-1.5">
              <Sparkles size={14} className="text-violet-400 animate-pulse" /> Suggest AI Budget
            </div>
            {suggestionResult ? (
              <div>
                <div className="text-3xl font-black text-white">{formatCurrency(suggestionResult.totalBudget)}</div>
                <div className="text-[10px] text-slate-500 mt-1 uppercase font-bold tracking-wider">Recommended</div>
              </div>
            ) : (
              <div className="text-xs text-slate-400 mt-1 pr-4 leading-relaxed">
                Analyze trip details to calculate an optimized spending estimate.
              </div>
            )}
          </div>
          <div className="flex gap-2 mt-4 relative z-10">
            <button 
              onClick={handleGetAiBudget}
              disabled={isSuggesting}
              className="flex-1 py-2 px-3 rounded-xl bg-violet-600/20 hover:bg-violet-600/30 border border-violet-500/20 text-[11px] text-violet-300 font-bold tracking-wide flex items-center justify-center gap-1.5 transition-all"
            >
              {isSuggesting ? (
                <>
                  <Loader2 size={12} className="animate-spin text-violet-400" /> Analyzing...
                </>
              ) : (
                <>
                  <Sparkles size={12} className="text-violet-400" /> {suggestionResult ? "Recalculate" : "Suggest AI Budget"}
                </>
              )}
            </button>
            {suggestionResult && (
              <button
                onClick={() => setShowSuggestionModal(true)}
                className="py-2 px-3 rounded-xl bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/20 text-[11px] text-emerald-400 font-bold transition-all"
                title="View suggestion details & apply"
              >
                View
              </button>
            )}
          </div>
        </div>

        <div className="bg-[#110E18] border border-white/5 rounded-[24px] p-6 shadow-lg">
          <div className="text-sm font-medium text-slate-400 mb-2">Spent</div>
          <div className="text-4xl font-black text-rose-400 flex items-center gap-2">
            {formatCurrency(spent)} <TrendingDown size={20} />
          </div>
        </div>

        <div className="bg-[#110E18] border border-white/5 rounded-[24px] p-6 shadow-lg">
          <div className="text-sm font-medium text-slate-400 mb-2">Remaining</div>
          <div className={`text-4xl font-black flex items-center gap-2 ${remaining >= 0 ? 'text-emerald-400' : 'text-rose-500'}`}>
            {formatCurrency(Math.abs(remaining))} {remaining >= 0 ? <TrendingUp size={20} /> : <TrendingDown size={20} />}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 bg-[#110E18] border border-white/5 rounded-[24px] p-8 shadow-lg">
          <h3 className="text-lg font-medium text-white mb-6">Recent Expenses</h3>
          {expenses.length === 0 ? (
            <div className="text-slate-500 text-center py-8">No expenses added yet.</div>
          ) : (
            <div className="space-y-4">
              {expenses.map((exp) => (
                <div key={exp.id} className="flex justify-between items-center p-4 bg-white/5 rounded-xl border border-white/5 hover:border-white/10 transition-colors group">
                  <div className="flex items-center gap-4">
                    <div className={`w-10 h-10 rounded-lg border flex items-center justify-center ${getCategoryBg(exp.category)}`}>
                      {getCategoryIcon(exp.category)}
                    </div>
                    <div>
                      <div className="font-medium text-slate-200">{exp.name}</div>
                      <div className="text-xs text-slate-500">{exp.category}</div>
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                    <div className="font-bold text-rose-400">-{formatCurrency(exp.amount)}</div>
                    <button onClick={() => handleDeleteExpense(exp.id)} className="text-slate-500 hover:text-rose-400 opacity-0 group-hover:opacity-100 transition-opacity">
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="bg-[#110E18] border border-white/5 rounded-[24px] p-8 shadow-lg h-fit">
          <h3 className="text-lg font-medium text-white mb-6">Add Expense</h3>
          <form onSubmit={handleAddExpense} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-400 mb-1">Expense Name</label>
              <input 
                type="text"
                value={newExpense.name}
                onChange={e => setNewExpense({...newExpense, name: e.target.value})}
                placeholder="e.g. Dinner at sushi bar"
                className="w-full bg-[#1A1625] border border-white/10 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-violet-500 transition-colors placeholder:text-slate-600"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-400 mb-1">Amount ({plannedTrip?.currencySymbol || '₹'})</label>
              <input 
                type="number"
                step="0.01"
                min="0"
                value={newExpense.amount}
                onChange={e => setNewExpense({...newExpense, amount: e.target.value})}
                placeholder="0.00"
                className="w-full bg-[#1A1625] border border-white/10 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-violet-500 transition-colors placeholder:text-slate-600"
              />
            </div>
            <div>
              <div className="flex justify-between items-center mb-1">
                <label className="block text-sm font-medium text-slate-400">Category</label>
                {isCategorizing && (
                  <span className="text-[10px] text-violet-400 flex items-center gap-1 animate-pulse">
                    <Loader2 size={10} className="animate-spin" /> Smart categorizing...
                  </span>
                )}
                {!isCategorizing && aiSuggested && (
                  <span className="text-[10px] text-emerald-400 flex items-center gap-1 bg-emerald-500/10 px-1.5 py-0.5 rounded border border-emerald-500/20">
                    <Sparkles size={10} /> AI Classified
                  </span>
                )}
                {!isCategorizing && !aiSuggested && newExpense.name.trim() && !isCategoryManuallySelected && (
                  <span className="text-[10px] text-sky-400 flex items-center gap-1 bg-sky-500/10 px-1.5 py-0.5 rounded border border-sky-500/20">
                    Auto-Matched
                  </span>
                )}
              </div>
              <div className="relative">
                <select 
                  value={newExpense.category}
                  onChange={e => {
                    setNewExpense({...newExpense, category: e.target.value});
                    setIsCategoryManuallySelected(true);
                  }}
                  className="w-full bg-[#1A1625] border border-white/10 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-violet-500 transition-colors appearance-none"
                >
                  {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
                <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-slate-500 text-xs">
                  ▼
                </div>
              </div>
            </div>
            <button 
              type="submit"
              disabled={!newExpense.name || !newExpense.amount}
              className="w-full mt-2 bg-gradient-to-r from-[#4C248A] to-[#2D1B4E] hover:from-[#5b2bae] hover:to-[#382260] disabled:opacity-50 text-white px-6 py-3 rounded-xl font-medium transition-all shadow-[0_0_15px_rgba(124,58,237,0.2)] flex items-center justify-center gap-2"
            >
              <Plus size={18} /> Add Expense
            </button>
          </form>
        </div>

        {/* Real-time Currency Converter Card */}
        <div className="bg-[#110E18] border border-white/5 rounded-[24px] p-8 shadow-lg h-fit flex flex-col">
          <div className="flex justify-between items-center mb-6">
            <div className="flex items-center gap-2.5">
              <div className="p-2.5 bg-violet-500/10 border border-violet-500/20 rounded-xl text-violet-400">
                <Coins size={18} />
              </div>
              <div>
                <h3 className="text-lg font-medium text-white">Currency Converter</h3>
                <p className="text-xs text-slate-500">Live destination exchange rates</p>
              </div>
            </div>
            
            <button
              type="button"
              onClick={() => fetchExchangeRates(baseCurrency)}
              disabled={loadingRates}
              className="p-2.5 bg-white/5 hover:bg-white/10 border border-white/5 rounded-xl text-slate-400 hover:text-white transition-all cursor-pointer"
              title="Refresh exchange rates"
            >
              <RefreshCw size={14} className={loadingRates ? 'animate-spin' : ''} />
            </button>
          </div>

          {/* Live rate info banner */}
          {rates[destCurrency] && (
            <div className="mb-6 p-4 rounded-2xl bg-violet-600/5 border border-violet-500/10 flex items-center justify-between">
              <div>
                <span className="text-[10px] text-slate-500 uppercase font-bold tracking-wider block">Exchange Rate</span>
                <span className="text-sm font-bold text-slate-200">
                  1 {baseCurrency} = {rates[destCurrency].toFixed(4)} {destCurrency}
                </span>
              </div>
              {lastUpdated && (
                <span className="text-[10px] text-slate-500 font-mono">
                  Updated {lastUpdated}
                </span>
              )}
            </div>
          )}

          {rateError && (
            <div className="mb-4 text-[11px] text-amber-400 bg-amber-500/10 border border-amber-500/20 rounded-xl p-3 flex items-center gap-2">
              <Info size={14} className="shrink-0" />
              <span>{rateError}</span>
            </div>
          )}

          <div className="space-y-4">
            {/* From Input */}
            <div>
              <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-1.5">
                From (Home Currency)
              </label>
              <div className="flex gap-2">
                <div className="relative w-28 shrink-0">
                  <select
                    value={baseCurrency}
                    onChange={(e) => setBaseCurrency(e.target.value)}
                    className="w-full bg-[#1A1625] border border-white/10 rounded-xl px-3 py-3 text-sm text-white focus:outline-none focus:border-violet-500 appearance-none"
                  >
                    {['USD', 'EUR', 'INR', 'GBP', 'JPY', 'CAD', 'AUD', 'SGD', 'CHF', 'AED', 'THB'].map(cur => (
                      <option key={cur} value={cur}>{cur}</option>
                    ))}
                  </select>
                  <div className="absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none text-slate-500 text-[10px]">
                    ▼
                  </div>
                </div>
                <input
                  type="number"
                  step="any"
                  value={baseAmount}
                  onChange={(e) => handleBaseAmountChange(e.target.value)}
                  placeholder="Amount"
                  className="w-full bg-[#1A1625] border border-white/10 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-violet-500 placeholder:text-slate-600"
                />
              </div>
            </div>

            {/* Direction Indicator */}
            <div className="flex justify-center -my-1">
              <div className="w-8 h-8 rounded-full bg-white/5 border border-white/5 flex items-center justify-center text-slate-500">
                <ArrowLeftRight size={13} className="rotate-90" />
              </div>
            </div>

            {/* To Input */}
            <div>
              <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-1.5">
                To (Trip Currency)
              </label>
              <div className="flex gap-2">
                <div className="w-28 shrink-0 bg-[#1A1625]/60 border border-white/5 text-slate-400 rounded-xl px-4 py-3 text-sm font-bold flex items-center justify-center select-none">
                  {destCurrency}
                </div>
                <input
                  type="number"
                  step="any"
                  value={destAmount}
                  onChange={(e) => handleDestAmountChange(e.target.value)}
                  placeholder="Amount"
                  className="w-full bg-[#1A1625] border border-white/10 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-violet-500 placeholder:text-slate-600"
                />
              </div>
            </div>
          </div>

          {/* Quick references matrix */}
          <div className="mt-6 pt-6 border-t border-white/5">
            <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3">Popular Conversions</h4>
            <div className="grid grid-cols-2 gap-2.5 text-xs">
              {['USD', 'EUR', 'INR', 'GBP'].filter(c => c !== destCurrency).slice(0, 4).map(cur => {
                let rateVal = rates[destCurrency];
                if (rates[destCurrency] && baseCurrency === cur) {
                  // Direct live rate
                } else {
                  // Fallback ratio via scales
                  const baseScale = getCurrencyScale(cur);
                  const destScale = getCurrencyScale(destCurrency);
                  rateVal = destScale / baseScale;
                }
                
                return (
                  <div key={cur} className="bg-white/[0.02] border border-white/[0.05] rounded-xl p-3 flex flex-col justify-center">
                    <span className="text-slate-500 font-bold text-[10px]">{cur} ➔ {destCurrency}</span>
                    <span className="text-slate-200 font-bold mt-0.5 font-mono">
                      1 = {rateVal ? rateVal.toFixed(2) : '...'}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {showSuggestionModal && suggestionResult && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="bg-[#110E18] border border-white/10 rounded-[28px] max-w-lg w-full p-8 shadow-2xl relative animate-in fade-in zoom-in duration-200">
            <button 
              onClick={() => setShowSuggestionModal(false)}
              className="absolute right-6 top-6 text-slate-400 hover:text-white transition-colors"
            >
              <X size={20} />
            </button>
            
            <div className="flex items-center gap-2 text-violet-400 font-bold mb-2">
              <Sparkles size={18} />
              <span className="text-xs tracking-wider uppercase">AI Budget Recommendation</span>
            </div>

            <h3 className="text-3xl font-extrabold text-white mb-1">
              {formatCurrency(suggestionResult.totalBudget)}
            </h3>
            <p className="text-slate-400 text-xs mb-6">
              Calculated dynamically for your trip to <span className="text-violet-400 font-semibold">{plannedTrip?.destination}</span> ({plannedTrip?.travelStyle || 'moderate'} style, {plannedTrip?.travelers || 1} travelers).
            </p>

            <div className="space-y-4 mb-6">
              <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider">Estimated Allocation Breakdown</h4>
              <div className="grid grid-cols-2 gap-3">
                <div className="bg-white/5 p-3.5 rounded-xl border border-white/5 flex items-center gap-3">
                  <div className="p-2 bg-amber-500/10 border border-amber-500/20 rounded-lg text-amber-400">
                    <Utensils size={16} />
                  </div>
                  <div>
                    <div className="text-[10px] text-slate-400 font-medium">Food / Dining</div>
                    <div className="text-xs font-bold text-white">{formatCurrency(suggestionResult.breakdown?.Food || 0)}</div>
                  </div>
                </div>

                <div className="bg-white/5 p-3.5 rounded-xl border border-white/5 flex items-center gap-3">
                  <div className="p-2 bg-sky-500/10 border border-sky-500/20 rounded-lg text-sky-400">
                    <Plane size={16} />
                  </div>
                  <div>
                    <div className="text-[10px] text-slate-400 font-medium">Local Travel</div>
                    <div className="text-xs font-bold text-white">{formatCurrency(suggestionResult.breakdown?.Travel || 0)}</div>
                  </div>
                </div>

                <div className="bg-white/5 p-3.5 rounded-xl border border-white/5 flex items-center gap-3">
                  <div className="p-2 bg-emerald-500/10 border border-emerald-500/20 rounded-lg text-emerald-400">
                    <Hotel size={16} />
                  </div>
                  <div>
                    <div className="text-[10px] text-slate-400 font-medium">Accommodation</div>
                    <div className="text-xs font-bold text-white">{formatCurrency(suggestionResult.breakdown?.Accommodation || 0)}</div>
                  </div>
                </div>

                <div className="bg-white/5 p-3.5 rounded-xl border border-white/5 flex items-center gap-3">
                  <div className="p-2 bg-violet-500/10 border border-violet-500/20 rounded-lg text-violet-400">
                    <Ticket size={16} />
                  </div>
                  <div>
                    <div className="text-[10px] text-slate-400 font-medium">Activities</div>
                    <div className="text-xs font-bold text-white">{formatCurrency(suggestionResult.breakdown?.Activities || 0)}</div>
                  </div>
                </div>
              </div>

              {suggestionResult.breakdown?.Contingency && (
                <div className="bg-[#1C162E]/40 border border-violet-500/10 p-3.5 rounded-xl flex items-center justify-between text-xs">
                  <span className="text-slate-400 font-medium">Contingency / Buffer</span>
                  <span className="text-violet-300 font-bold">{formatCurrency(suggestionResult.breakdown.Contingency)}</span>
                </div>
              )}
            </div>

            {suggestionResult.explanation && (
              <div className="bg-white/5 border border-white/5 rounded-2xl p-4 mb-6">
                <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Tactical Financial Analysis</h4>
                <p className="text-xs text-slate-300 leading-relaxed italic">
                  "{suggestionResult.explanation}"
                </p>
              </div>
            )}

            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => setShowSuggestionModal(false)}
                className="flex-1 px-4 py-3 bg-white/5 hover:bg-white/10 text-white rounded-xl text-sm font-bold transition-all text-center"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleApplyAiBudget}
                className="flex-1 px-4 py-3 bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 text-white rounded-xl text-sm font-bold transition-all shadow-lg shadow-violet-900/30 flex items-center justify-center gap-2 text-center"
              >
                <Check size={16} /> Apply This Budget
              </button>
            </div>
          </div>
        </div>
      )}
    </>)}</main>
  );
}
