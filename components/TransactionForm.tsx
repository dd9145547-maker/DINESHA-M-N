
import React, { useState } from 'react';
import { Category, TransactionType, Transaction } from '../types';
import { CATEGORY_ICONS } from '../constants';

interface TransactionFormProps {
  onSave: (transaction: Omit<Transaction, 'id'>) => void;
  onCancel: () => void;
}

export const TransactionForm: React.FC<TransactionFormProps> = ({ onSave, onCancel }) => {
  const [type, setType] = useState<TransactionType>('EXPENSE');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState<Category>(Category.Food);
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [note, setNote] = useState('');
  const [method, setMethod] = useState('Cash');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!amount || isNaN(Number(amount))) return;
    
    onSave({
      type,
      amount: Number(amount),
      category,
      date,
      note,
      paymentMethod: method
    });
  };

  return (
    <div className="bg-white p-6 rounded-2xl shadow-xl max-w-md w-full animate-in fade-in zoom-in duration-200">
      <h2 className="text-xl font-bold mb-6 text-slate-800">Add New Entry</h2>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="flex bg-slate-100 p-1 rounded-lg">
          <button
            type="button"
            onClick={() => setType('INCOME')}
            className={`flex-1 py-2 text-sm font-semibold rounded-md transition-all ${type === 'INCOME' ? 'bg-white text-[#43A047] shadow-sm' : 'text-slate-500'}`}
          >
            Income
          </button>
          <button
            type="button"
            onClick={() => setType('EXPENSE')}
            className={`flex-1 py-2 text-sm font-semibold rounded-md transition-all ${type === 'EXPENSE' ? 'bg-white text-[#E53935] shadow-sm' : 'text-slate-500'}`}
          >
            Expense
          </button>
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Amount</label>
          <input
            type="number"
            required
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            placeholder="0.00"
            className="w-full px-4 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none"
          />
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Category</label>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value as Category)}
            className="w-full px-4 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none"
          >
            {Object.values(Category).map(cat => (
              <option key={cat} value={cat}>{CATEGORY_ICONS[cat]} {cat}</option>
            ))}
          </select>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Date</label>
            <input
              type="date"
              required
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="w-full px-4 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Method</label>
            <select
              value={method}
              onChange={(e) => setMethod(e.target.value)}
              className="w-full px-4 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none"
            >
              <option>Cash</option>
              <option>Card</option>
              <option>Transfer</option>
            </select>
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Note (Optional)</label>
          <textarea
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="What was this for?"
            className="w-full px-4 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none h-20 resize-none"
          />
        </div>

        <div className="flex gap-3 pt-4">
          <button
            type="button"
            onClick={onCancel}
            className="flex-1 py-3 border border-slate-200 text-slate-600 font-bold rounded-xl hover:bg-slate-50 transition-colors"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="flex-1 py-3 bg-[#1976D2] text-white font-bold rounded-xl hover:bg-blue-700 transition-colors shadow-lg"
          >
            Save
          </button>
        </div>
      </form>
    </div>
  );
};
