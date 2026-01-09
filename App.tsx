
import React, { useState, useEffect, useMemo } from 'react';
import { Transaction, Category, Budget, UserProfile } from './types';
import { Dashboard } from './components/Dashboard';
import { TransactionForm } from './components/TransactionForm';
import { CATEGORY_ICONS, CURRENCIES } from './constants';
import { getFinancialAdvice } from './services/geminiService';

const App: React.FC = () => {
  // State
  const [transactions, setTransactions] = useState<Transaction[]>(() => {
    const saved = localStorage.getItem('spend-sense-transactions');
    return saved ? JSON.parse(saved) : [];
  });
  const [budget, setBudget] = useState<Budget>({ limitAmount: 2000, period: 'MONTHLY' });
  const [profile, setProfile] = useState<UserProfile>({ 
    name: 'Priya Sharma', 
    incomeRange: '0-50k', 
    currency: '₹' 
  });
  
  const [activeTab, setActiveTab] = useState<'dashboard' | 'transactions' | 'budgets' | 'ai'>('dashboard');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [aiInsights, setAiInsights] = useState<string | null>(null);
  const [isAiLoading, setIsAiLoading] = useState(false);

  // Persistence
  useEffect(() => {
    localStorage.setItem('spend-sense-transactions', JSON.stringify(transactions));
  }, [transactions]);

  // Handlers
  const addTransaction = (t: Omit<Transaction, 'id'>) => {
    const newTransaction: Transaction = {
      ...t,
      id: Math.random().toString(36).substring(2, 9),
    };
    setTransactions(prev => [newTransaction, ...prev]);
    setIsModalOpen(false);
  };

  const deleteTransaction = (id: string) => {
    setTransactions(prev => prev.filter(t => t.id !== id));
  };

  const handleFetchAiAdvice = async () => {
    setIsAiLoading(true);
    const advice = await getFinancialAdvice(transactions, budget);
    setAiInsights(advice);
    setIsAiLoading(false);
  };

  const exportToCSV = () => {
    const headers = ['Date', 'Type', 'Category', 'Amount', 'Method', 'Note'];
    const rows = transactions.map(t => [
      t.date,
      t.type,
      t.category,
      t.amount,
      t.paymentMethod || '',
      t.note || ''
    ]);
    const csvContent = "data:text/csv;charset=utf-8," 
      + headers.join(",") + "\n" 
      + rows.map(e => e.join(",")).join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", "spend_sense_report.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Calculations
  const monthlyExpense = useMemo(() => {
    const now = new Date();
    return transactions
      .filter(t => t.type === 'EXPENSE' && new Date(t.date).getMonth() === now.getMonth())
      .reduce((acc, t) => acc + t.amount, 0);
  }, [transactions]);

  const budgetProgress = (monthlyExpense / budget.limitAmount) * 100;

  return (
    <div className="min-h-screen bg-[#F5F5F5] pb-24 lg:pb-0 lg:flex">
      {/* Sidebar (Desktop) */}
      <aside className="hidden lg:flex flex-col w-64 bg-white border-r border-slate-200 h-screen sticky top-0 p-6">
        <div className="flex items-center gap-2 mb-10">
          <div className="w-10 h-10 bg-[#1976D2] rounded-xl flex items-center justify-center text-white font-bold text-xl shadow-lg shadow-blue-200">
            S
          </div>
          <h1 className="text-xl font-bold tracking-tight text-slate-800">SpendSense</h1>
        </div>

        <nav className="flex-1 space-y-1">
          <button 
            onClick={() => setActiveTab('dashboard')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${activeTab === 'dashboard' ? 'bg-blue-50 text-[#1976D2] font-semibold' : 'text-slate-500 hover:bg-slate-50'}`}
          >
            📊 Dashboard
          </button>
          <button 
            onClick={() => setActiveTab('transactions')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${activeTab === 'transactions' ? 'bg-blue-50 text-[#1976D2] font-semibold' : 'text-slate-500 hover:bg-slate-50'}`}
          >
            💸 Transactions
          </button>
          <button 
            onClick={() => setActiveTab('budgets')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${activeTab === 'budgets' ? 'bg-blue-50 text-[#1976D2] font-semibold' : 'text-slate-500 hover:bg-slate-50'}`}
          >
            🎯 Budgets
          </button>
          <button 
            onClick={() => setActiveTab('ai')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${activeTab === 'ai' ? 'bg-blue-50 text-[#1976D2] font-semibold' : 'text-slate-500 hover:bg-slate-50'}`}
          >
            ✨ AI Insights
          </button>
        </nav>

        <div className="mt-auto pt-6 border-t border-slate-100">
          <div className="flex items-center gap-3">
            <img src="https://picsum.photos/40/40" className="w-10 h-10 rounded-full border border-slate-200" alt="Profile" />
            <div>
              <p className="text-sm font-bold text-slate-800">{profile.name}</p>
              <p className="text-xs text-slate-500">Free Tier</p>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 max-w-5xl mx-auto px-4 py-8 lg:px-8">
        {/* Header */}
        <header className="flex justify-between items-center mb-8">
          <div>
            <h2 className="text-2xl font-bold text-slate-900">
              {activeTab === 'dashboard' && 'Welcome back!'}
              {activeTab === 'transactions' && 'All Transactions'}
              {activeTab === 'budgets' && 'Budget Management'}
              {activeTab === 'ai' && 'Smart Insights'}
            </h2>
            <p className="text-slate-500 text-sm">Managing your finances with intelligence.</p>
          </div>
          <button 
            onClick={() => setIsModalOpen(true)}
            className="bg-[#1976D2] text-white px-5 py-2.5 rounded-xl font-bold shadow-lg shadow-blue-200 hover:bg-blue-700 transition-all active:scale-95"
          >
            + Add New
          </button>
        </header>

        {/* Tab Content */}
        {activeTab === 'dashboard' && (
          <div className="space-y-6">
            <Dashboard transactions={transactions} currency={profile.currency} />
            <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">
              <div className="flex justify-between items-center mb-4">
                <h3 className="font-bold text-slate-800">Recent Transactions</h3>
                <button onClick={() => setActiveTab('transactions')} className="text-sm text-blue-600 font-semibold hover:underline">View All</button>
              </div>
              <div className="space-y-3">
                {transactions.slice(0, 5).map(t => (
                  <div key={t.id} className="flex items-center justify-between p-3 hover:bg-slate-50 rounded-xl transition-colors">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-slate-100 rounded-lg flex items-center justify-center text-xl">
                        {CATEGORY_ICONS[t.category]}
                      </div>
                      <div>
                        <p className="font-semibold text-slate-800">{t.category}</p>
                        <p className="text-xs text-slate-400">{t.date}</p>
                      </div>
                    </div>
                    <p className={`font-bold ${t.type === 'INCOME' ? 'text-[#43A047]' : 'text-slate-800'}`}>
                      {t.type === 'INCOME' ? '+' : '-'}{profile.currency}{t.amount.toLocaleString()}
                    </p>
                  </div>
                ))}
                {transactions.length === 0 && (
                  <p className="text-center text-slate-400 py-4 italic">No transactions yet. Start by adding one!</p>
                )}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'transactions' && (
          <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
            <div className="p-4 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
              <span className="text-sm font-bold text-slate-600">{transactions.length} Transactions</span>
              <button 
                onClick={exportToCSV}
                className="text-xs font-bold text-blue-600 border border-blue-200 px-3 py-1 rounded-lg hover:bg-blue-50 transition-colors"
              >
                Export CSV
              </button>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead className="bg-slate-50 text-xs font-bold text-slate-500 uppercase">
                  <tr>
                    <th className="px-6 py-4">Date</th>
                    <th className="px-6 py-4">Category</th>
                    <th className="px-6 py-4">Note</th>
                    <th className="px-6 py-4">Amount</th>
                    <th className="px-6 py-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {transactions.map(t => (
                    <tr key={t.id} className="hover:bg-slate-50 transition-colors group">
                      <td className="px-6 py-4 text-sm text-slate-500">{t.date}</td>
                      <td className="px-6 py-4 font-semibold text-slate-800 flex items-center gap-2">
                        <span>{CATEGORY_ICONS[t.category]}</span>
                        {t.category}
                      </td>
                      <td className="px-6 py-4 text-sm text-slate-400 max-w-xs truncate">{t.note || '-'}</td>
                      <td className={`px-6 py-4 font-bold ${t.type === 'INCOME' ? 'text-[#43A047]' : 'text-slate-800'}`}>
                        {profile.currency}{t.amount.toLocaleString()}
                      </td>
                      <td className="px-6 py-4 text-right">
                        <button 
                          onClick={() => deleteTransaction(t.id)}
                          className="text-red-300 hover:text-red-600 opacity-0 group-hover:opacity-100 transition-opacity"
                        >
                          🗑️
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {activeTab === 'budgets' && (
          <div className="space-y-6">
            <div className="bg-white p-8 rounded-2xl shadow-sm border border-slate-100">
              <h3 className="text-lg font-bold text-slate-800 mb-6">Monthly Budget Status</h3>
              <div className="flex justify-between items-end mb-2">
                <div>
                  <p className="text-sm text-slate-400">Spent this month</p>
                  <p className="text-3xl font-bold text-slate-800">{profile.currency}{monthlyExpense.toLocaleString()}</p>
                </div>
                <div className="text-right">
                  <p className="text-sm text-slate-400">Total Budget</p>
                  <p className="text-lg font-semibold text-slate-600">{profile.currency}{budget.limitAmount.toLocaleString()}</p>
                </div>
              </div>
              
              <div className="w-full bg-slate-100 h-4 rounded-full overflow-hidden mb-4">
                <div 
                  className={`h-full transition-all duration-500 ${budgetProgress > 90 ? 'bg-red-500' : budgetProgress > 70 ? 'bg-orange-400' : 'bg-[#1976D2]'}`}
                  style={{ width: `${Math.min(budgetProgress, 100)}%` }}
                />
              </div>
              
              <div className="flex justify-between text-xs font-bold uppercase tracking-wider">
                <span className={budgetProgress > 100 ? 'text-red-500' : 'text-slate-400'}>
                  {Math.round(budgetProgress)}% consumed
                </span>
                <span className="text-slate-400">
                  {profile.currency}{(budget.limitAmount - monthlyExpense).toLocaleString()} remaining
                </span>
              </div>
              
              {budgetProgress > 90 && (
                <div className="mt-6 p-4 bg-red-50 border border-red-100 rounded-xl flex items-center gap-3 text-red-700 animate-pulse">
                  <span>⚠️</span>
                  <p className="text-sm font-semibold">Careful! You've used almost your entire monthly budget.</p>
                </div>
              )}
            </div>

            <div className="bg-white p-6 rounded-2xl border border-slate-100">
              <h3 className="font-bold mb-4">Update Budget Settings</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Monthly Limit</label>
                  <input 
                    type="number"
                    value={budget.limitAmount}
                    onChange={(e) => setBudget({...budget, limitAmount: Number(e.target.value)})}
                    className="w-full px-4 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Currency</label>
                  <select 
                    value={profile.currency}
                    onChange={(e) => setProfile({...profile, currency: e.target.value})}
                    className="w-full px-4 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none"
                  >
                    {CURRENCIES.map(c => <option key={c.code} value={c.symbol}>{c.code} ({c.symbol})</option>)}
                  </select>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'ai' && (
          <div className="space-y-6">
            <div className="bg-gradient-to-br from-[#1976D2] to-blue-800 p-8 rounded-2xl shadow-xl text-white">
              <div className="flex items-center gap-4 mb-4">
                <div className="w-12 h-12 bg-white/20 backdrop-blur-md rounded-2xl flex items-center justify-center text-2xl">
                  ✨
                </div>
                <div>
                  <h3 className="text-xl font-bold">AI Financial Advisor</h3>
                  <p className="text-blue-100 text-sm">Powered by Gemini for smart money management.</p>
                </div>
              </div>
              <p className="text-blue-50/80 text-sm leading-relaxed mb-6">
                Our AI analyzes your spending patterns, identifies trends you might have missed, 
                and provides personalized advice to help you reach your financial goals faster.
              </p>
              <button 
                onClick={handleFetchAiAdvice}
                disabled={isAiLoading || transactions.length === 0}
                className="bg-white text-blue-700 px-6 py-3 rounded-xl font-bold shadow-lg hover:bg-blue-50 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isAiLoading ? 'Analyzing Data...' : 'Generate New Insights'}
              </button>
            </div>

            {aiInsights && (
              <div className="bg-white p-8 rounded-2xl border border-slate-100 shadow-sm animate-in slide-in-from-bottom-4 duration-500">
                <h4 className="font-bold text-slate-800 mb-4 border-b pb-2">Analysis Results</h4>
                <div className="prose prose-slate max-w-none text-slate-600 whitespace-pre-line leading-relaxed">
                  {aiInsights}
                </div>
              </div>
            )}

            {!aiInsights && !isAiLoading && transactions.length === 0 && (
              <div className="text-center py-12 text-slate-400 italic">
                Add some transactions first to enable AI analysis.
              </div>
            )}
          </div>
        )}
      </main>

      {/* Mobile Navigation */}
      <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-slate-200 flex justify-around p-2 lg:hidden shadow-2xl z-40">
        <button onClick={() => setActiveTab('dashboard')} className={`flex flex-col items-center p-2 rounded-xl flex-1 ${activeTab === 'dashboard' ? 'text-[#1976D2]' : 'text-slate-400'}`}>
          <span className="text-xl">📊</span>
          <span className="text-[10px] font-bold uppercase">Home</span>
        </button>
        <button onClick={() => setActiveTab('transactions')} className={`flex flex-col items-center p-2 rounded-xl flex-1 ${activeTab === 'transactions' ? 'text-[#1976D2]' : 'text-slate-400'}`}>
          <span className="text-xl">💸</span>
          <span className="text-[10px] font-bold uppercase">Logs</span>
        </button>
        <button onClick={() => setActiveTab('budgets')} className={`flex flex-col items-center p-2 rounded-xl flex-1 ${activeTab === 'budgets' ? 'text-[#1976D2]' : 'text-slate-400'}`}>
          <span className="text-xl">🎯</span>
          <span className="text-[10px] font-bold uppercase">Budget</span>
        </button>
        <button onClick={() => setActiveTab('ai')} className={`flex flex-col items-center p-2 rounded-xl flex-1 ${activeTab === 'ai' ? 'text-[#1976D2]' : 'text-slate-400'}`}>
          <span className="text-xl">✨</span>
          <span className="text-[10px] font-bold uppercase">AI</span>
        </button>
      </nav>

      {/* Modal Overlay */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <TransactionForm 
            onSave={addTransaction} 
            onCancel={() => setIsModalOpen(false)} 
          />
        </div>
      )}
    </div>
  );
};

export default App;
