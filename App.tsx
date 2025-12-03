import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { Plus, Moon, Sun, Filter, Sparkles, X, CheckSquare, Trash2, CheckCircle2 } from 'lucide-react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';
import { Category, Expense, FilterType } from './types';
import { Button } from './components/Button';
import { ExpenseCard, getCategoryIcon } from './components/ExpenseCard';
import { analyzeSpending } from './services/geminiService';

// --- Local Storage Hooks ---
const useLocalStorage = <T,>(key: string, initialValue: T): [T, React.Dispatch<React.SetStateAction<T>>] => {
  const [storedValue, setStoredValue] = useState<T>(() => {
    try {
      const item = window.localStorage.getItem(key);
      return item ? JSON.parse(item) : initialValue;
    } catch (error) {
      console.error(error);
      return initialValue;
    }
  });

  useEffect(() => {
    try {
      window.localStorage.setItem(key, JSON.stringify(storedValue));
    } catch (error) {
      console.error(error);
    }
  }, [key, storedValue]);

  return [storedValue, setStoredValue];
};

function App() {
  // --- State ---
  const [expenses, setExpenses] = useLocalStorage<Expense[]>('expenses_v1', []);
  const [isDarkMode, setIsDarkMode] = useLocalStorage<boolean>('darkMode', false);
  const [filter, setFilter] = useState<FilterType>('All');
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [aiInsight, setAiInsight] = useState<string | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  // Selection Mode State
  const [selectionMode, setSelectionMode] = useState(false);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());

  // Form State
  const [title, setTitle] = useState('');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState<Category>(Category.Food);

  // --- Effects ---
  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [isDarkMode]);

  // --- Derived State (Memoized) ---
  const filteredExpenses = useMemo(() => {
    const now = new Date();
    return expenses.filter(expense => {
      const expenseDate = new Date(expense.date);
      if (filter === 'Week') {
        const oneWeekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
        return expenseDate >= oneWeekAgo;
      }
      if (filter === 'Month') {
        const oneMonthAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
        return expenseDate >= oneMonthAgo;
      }
      return true;
    }).sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }, [expenses, filter]);

  const totalExpense = useMemo(() => {
    return filteredExpenses.reduce((acc, curr) => acc + curr.amount, 0);
  }, [filteredExpenses]);

  const chartData = useMemo(() => {
    const data: Record<string, number> = {};
    filteredExpenses.forEach(e => {
      data[e.category] = (data[e.category] || 0) + e.amount;
    });
    return Object.entries(data).map(([name, value]) => ({ name, value }));
  }, [filteredExpenses]);

  const COLORS = ['#6366f1', '#10b981', '#f59e0b', '#ef4444', '#ec4899', '#8b5cf6'];

  // --- Handlers ---
  const handleAddExpense = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !amount) return;

    const newExpense: Expense = {
      id: crypto.randomUUID(),
      title,
      amount: parseFloat(amount),
      category,
      date: new Date().toISOString(),
    };

    setExpenses(prev => [newExpense, ...prev]);
    setTitle('');
    setAmount('');
    setCategory(Category.Food);
    setIsFormOpen(false);
    setAiInsight(null);
  };

  const handleDelete = (id: string) => {
    setExpenses(prev => prev.filter(e => e.id !== id));
    setAiInsight(null);
  };

  const handleAnalyze = async () => {
    setIsAnalyzing(true);
    const insight = await analyzeSpending(expenses.slice(0, 20));
    setAiInsight(insight);
    setIsAnalyzing(false);
  };

  // --- Selection Mode Handlers ---
  const toggleSelectionMode = () => {
    setSelectionMode(!selectionMode);
    setSelectedIds(new Set());
    setIsFormOpen(false);
  };

  const handleLongPress = (id: string) => {
    if (!selectionMode) {
      setSelectionMode(true);
      const newSet = new Set<string>();
      newSet.add(id);
      setSelectedIds(newSet);
      // Haptic feedback
      if (navigator.vibrate) navigator.vibrate(50);
    }
  };

  const handleToggleSelect = (id: string) => {
    setSelectedIds(prev => {
      const newSet = new Set(prev);
      if (newSet.has(id)) {
        newSet.delete(id);
      } else {
        newSet.add(id);
      }
      return newSet;
    });
  };

  const handleBulkDelete = () => {
    if (selectedIds.size === 0) return;
    
    if (window.confirm(`Delete ${selectedIds.size} selected expenses?`)) {
      setExpenses(prev => prev.filter(e => !selectedIds.has(e.id)));
      setSelectionMode(false);
      setSelectedIds(new Set());
      setAiInsight(null);
    }
  };

  // --- Render Helpers ---
  const toggleTheme = () => setIsDarkMode(!isDarkMode);

  return (
    <div className="min-h-screen pb-20 md:pb-0 transition-colors duration-300">
      
      {/* Mobile-first Container */}
      <div className="max-w-md mx-auto min-h-screen bg-gray-50 dark:bg-gray-900 shadow-2xl overflow-hidden relative flex flex-col">
        
        {/* Header */}
        <header className={`px-6 pt-8 pb-4 sticky top-0 z-10 transition-colors duration-200 ${selectionMode ? 'bg-indigo-600 dark:bg-indigo-900' : 'bg-white dark:bg-gray-900'}`}>
          <div className="flex justify-between items-center mb-6 min-h-[40px]">
            {selectionMode ? (
              // Selection Mode Header
              <>
                <div className="flex items-center gap-3 text-white">
                  <CheckCircle2 size={24} />
                  <span className="text-xl font-bold">{selectedIds.size} Selected</span>
                </div>
                <button 
                  onClick={toggleSelectionMode}
                  className="text-white/80 hover:text-white p-2 rounded-full hover:bg-white/10"
                >
                  <span className="text-sm font-medium">Cancel</span>
                </button>
              </>
            ) : (
              // Normal Header
              <>
                <div>
                  <h1 className="text-2xl font-bold text-gray-900 dark:text-white tracking-tight">ZenSpend</h1>
                  <p className="text-sm text-gray-500 dark:text-gray-400">Track smoothly, spend wisely.</p>
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => setSelectionMode(true)}
                    className="p-2 rounded-full bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors"
                    aria-label="Select expenses"
                  >
                    <CheckSquare size={20} />
                  </button>
                  <button 
                    onClick={toggleTheme}
                    className="p-2 rounded-full bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors"
                  >
                    {isDarkMode ? <Sun size={20} /> : <Moon size={20} />}
                  </button>
                </div>
              </>
            )}
          </div>

          {/* Total Card - Hide in selection mode to save space/reduce noise? Or keep it? keeping it for context but dimming it */}
          <div className={`transition-opacity duration-300 ${selectionMode ? 'opacity-40 pointer-events-none' : 'opacity-100'}`}>
            <div className="bg-gradient-to-br from-primary to-indigo-700 rounded-3xl p-6 text-white shadow-lg shadow-indigo-500/20 relative overflow-hidden">
              <div className="absolute top-0 right-0 p-4 opacity-10">
                <Sparkles size={100} />
              </div>
              <p className="text-indigo-100 text-sm font-medium mb-1">Total Spent ({filter})</p>
              <h2 className="text-4xl font-bold tracking-tight">${totalExpense.toFixed(2)}</h2>
              
              <div className="mt-6 flex gap-2">
                <button 
                  onClick={handleAnalyze} 
                  disabled={isAnalyzing || expenses.length === 0}
                  className="flex items-center gap-2 bg-white/20 hover:bg-white/30 backdrop-blur-md px-3 py-1.5 rounded-lg text-xs font-medium transition-all"
                >
                  <Sparkles size={14} />
                  {isAnalyzing ? 'Analyzing...' : 'AI Insights'}
                </button>
              </div>
            </div>
            
            {/* AI Insight Box */}
            {aiInsight && !selectionMode && (
              <div className="mt-4 p-4 bg-indigo-50 dark:bg-indigo-900/20 border border-indigo-100 dark:border-indigo-900/50 rounded-2xl animate-in fade-in slide-in-from-top-4">
                <div className="flex gap-3">
                  <div className="mt-1 min-w-[20px] text-primary">
                    <Sparkles size={16} />
                  </div>
                  <p className="text-sm text-gray-700 dark:text-indigo-200 leading-relaxed italic">
                    "{aiInsight}"
                  </p>
                  <button onClick={() => setAiInsight(null)} className="text-gray-400 hover:text-gray-600">
                    <X size={14} />
                  </button>
                </div>
              </div>
            )}
          </div>
        </header>

        {/* Scrollable Content */}
        <main className="flex-1 overflow-y-auto px-6 pb-28 no-scrollbar">
          
          {/* Charts Area */}
          {filteredExpenses.length > 0 && !selectionMode && (
            <div className="mb-8 h-48 w-full">
               <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={chartData}
                    cx="50%"
                    cy="50%"
                    innerRadius={40}
                    outerRadius={70}
                    paddingAngle={5}
                    dataKey="value"
                    stroke="none"
                  >
                    {chartData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: isDarkMode ? '#1f2937' : '#fff',
                      borderColor: 'transparent',
                      borderRadius: '12px',
                      boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
                      color: isDarkMode ? '#fff' : '#000'
                    }} 
                    itemStyle={{ color: isDarkMode ? '#fff' : '#000' }}
                    formatter={(value: number) => `$${value.toFixed(2)}`}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
          )}

          {/* Filter Tabs */}
          {!selectionMode && (
            <div className="flex gap-2 mb-6 overflow-x-auto no-scrollbar py-1">
              {(['All', 'Month', 'Week'] as FilterType[]).map((f) => (
                <button
                  key={f}
                  onClick={() => setFilter(f)}
                  className={`px-4 py-2 rounded-full text-xs font-medium whitespace-nowrap transition-all ${
                    filter === f 
                      ? 'bg-gray-900 dark:bg-white text-white dark:text-gray-900' 
                      : 'bg-white dark:bg-gray-800 text-gray-500 dark:text-gray-400 border border-gray-100 dark:border-gray-700'
                  }`}
                >
                  {f}
                </button>
              ))}
            </div>
          )}

          {/* Expense List */}
          <div className="space-y-4">
            <div className="flex justify-between items-center mb-2">
              <h3 className="text-lg font-bold text-gray-900 dark:text-white">
                {selectionMode ? 'Select Items' : 'Recent Transactions'}
              </h3>
              <span className="text-xs text-gray-400 font-medium">{filteredExpenses.length} entries</span>
            </div>
            
            {filteredExpenses.length === 0 ? (
              <div className="text-center py-12 opacity-50">
                <div className="w-16 h-16 bg-gray-200 dark:bg-gray-800 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Filter size={24} className="text-gray-400" />
                </div>
                <p className="text-gray-500 dark:text-gray-400">No expenses found for this period.</p>
              </div>
            ) : (
              filteredExpenses.map(expense => (
                <ExpenseCard 
                  key={expense.id} 
                  expense={expense} 
                  onDelete={handleDelete}
                  selectionMode={selectionMode}
                  isSelected={selectedIds.has(expense.id)}
                  onToggleSelect={handleToggleSelect}
                  onLongPress={handleLongPress}
                />
              ))
            )}
          </div>
        </main>

        {/* Floating Action Button (Dynamic) */}
        <div className="absolute bottom-6 right-6 z-30">
          {selectionMode ? (
            <button
              onClick={handleBulkDelete}
              disabled={selectedIds.size === 0}
              className={`w-14 h-14 rounded-full shadow-2xl flex items-center justify-center transition-all ${
                selectedIds.size > 0 
                  ? 'bg-red-500 text-white hover:bg-red-600 hover:scale-105 shadow-red-500/30' 
                  : 'bg-gray-300 dark:bg-gray-700 text-gray-500 dark:text-gray-500 cursor-not-allowed'
              }`}
            >
              <Trash2 size={24} />
            </button>
          ) : (
            <button
              onClick={() => setIsFormOpen(true)}
              className="w-14 h-14 bg-gray-900 dark:bg-indigo-500 text-white rounded-full shadow-2xl shadow-gray-900/30 flex items-center justify-center hover:scale-105 transition-transform"
            >
              <Plus size={28} />
            </button>
          )}
        </div>

        {/* Add Expense Modal */}
        {isFormOpen && (
          <div className="absolute inset-0 z-50 flex items-end sm:items-center justify-center bg-black/20 backdrop-blur-sm">
            <div 
              className="w-full h-[80%] sm:h-auto sm:max-w-md bg-white dark:bg-gray-900 rounded-t-3xl sm:rounded-3xl p-6 shadow-2xl animate-in slide-in-from-bottom-10"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-xl font-bold text-gray-900 dark:text-white">Add Expense</h2>
                <button onClick={() => setIsFormOpen(false)} className="p-2 text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-full">
                  <X size={20} />
                </button>
              </div>

              <form onSubmit={handleAddExpense} className="space-y-4">
                <div>
                  <label className="block text-xs font-medium text-gray-500 mb-1">Title</label>
                  <input
                    type="text"
                    required
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="e.g. Grocery Shopping"
                    className="w-full px-4 py-3 bg-gray-50 dark:bg-gray-800 border-none rounded-xl focus:ring-2 focus:ring-primary dark:text-white"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-gray-500 mb-1">Amount</label>
                  <div className="relative">
                    <span className="absolute left-4 top-3.5 text-gray-400 font-bold">$</span>
                    <input
                      type="number"
                      required
                      min="0.01"
                      step="0.01"
                      value={amount}
                      onChange={(e) => setAmount(e.target.value)}
                      placeholder="0.00"
                      className="w-full pl-8 pr-4 py-3 bg-gray-50 dark:bg-gray-800 border-none rounded-xl focus:ring-2 focus:ring-primary dark:text-white font-mono text-lg"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-gray-500 mb-1">Category</label>
                  <div className="grid grid-cols-3 gap-2">
                    {Object.values(Category).map((cat) => (
                      <button
                        type="button"
                        key={cat}
                        onClick={() => setCategory(cat)}
                        className={`py-3 px-2 rounded-xl text-xs font-medium transition-all flex flex-col items-center justify-center gap-2 ${
                          category === cat
                            ? 'bg-primary text-white shadow-lg shadow-primary/30 ring-2 ring-primary ring-offset-2 ring-offset-white dark:ring-offset-gray-900'
                            : 'bg-gray-50 dark:bg-gray-800 text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700'
                        }`}
                      >
                        {getCategoryIcon(cat, 20)}
                        <span>{cat}</span>
                      </button>
                    ))}
                  </div>
                </div>

                <div className="pt-4">
                  <Button type="submit" fullWidth>Save Expense</Button>
                </div>
              </form>
            </div>
          </div>
        )}

      </div>
    </div>
  );
}

export default App;