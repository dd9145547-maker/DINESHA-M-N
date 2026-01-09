
import React, { useMemo } from 'react';
import { 
  PieChart, Pie, Cell, ResponsiveContainer, 
  BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid, Legend 
} from 'recharts';
import { Transaction, Category } from '../types';
import { APP_COLORS } from '../constants';

interface DashboardProps {
  transactions: Transaction[];
  currency: string;
}

export const Dashboard: React.FC<DashboardProps> = ({ transactions, currency }) => {
  const stats = useMemo(() => {
    const income = transactions
      .filter(t => t.type === 'INCOME')
      .reduce((acc, t) => acc + t.amount, 0);
    const expenses = transactions
      .filter(t => t.type === 'EXPENSE')
      .reduce((acc, t) => acc + t.amount, 0);
    const balance = income - expenses;

    // Category aggregation
    const categoryDataMap: Record<string, number> = {};
    transactions
      .filter(t => t.type === 'EXPENSE')
      .forEach(t => {
        categoryDataMap[t.category] = (categoryDataMap[t.category] || 0) + t.amount;
      });

    const categoryData = Object.entries(categoryDataMap).map(([name, value]) => ({ name, value }));
    const mostSpent = categoryData.sort((a, b) => b.value - a.value)[0]?.name || 'N/A';

    // Monthly trend (dummy month logic for display)
    const trendMap: Record<string, { income: number; expense: number }> = {};
    transactions.forEach(t => {
      const month = new Date(t.date).toLocaleString('default', { month: 'short' });
      if (!trendMap[month]) trendMap[month] = { income: 0, expense: 0 };
      if (t.type === 'INCOME') trendMap[month].income += t.amount;
      else trendMap[month].expense += t.amount;
    });
    const trendData = Object.entries(trendMap).map(([month, vals]) => ({ month, ...vals }));

    return { income, expenses, balance, categoryData, mostSpent, trendData };
  }, [transactions]);

  const COLORS = ['#1976D2', '#43A047', '#FFB300', '#E53935', '#8E24AA', '#039BE5'];

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 transition-transform hover:scale-[1.02]">
          <p className="text-slate-500 text-sm font-medium">Total Income</p>
          <h2 className="text-2xl font-bold text-[#43A047]">{currency}{stats.income.toLocaleString()}</h2>
        </div>
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 transition-transform hover:scale-[1.02]">
          <p className="text-slate-500 text-sm font-medium">Total Expenses</p>
          <h2 className="text-2xl font-bold text-[#E53935]">{currency}{stats.expenses.toLocaleString()}</h2>
        </div>
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 transition-transform hover:scale-[1.02]">
          <p className="text-slate-500 text-sm font-medium">Current Balance</p>
          <h2 className={`text-2xl font-bold ${stats.balance >= 0 ? 'text-slate-800' : 'text-red-500'}`}>
            {currency}{stats.balance.toLocaleString()}
          </h2>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
          <div className="flex justify-between items-center mb-6">
            <h3 className="font-bold text-slate-800">Spending by Category</h3>
            <span className="text-xs bg-slate-100 px-2 py-1 rounded text-slate-500">Most Spent: {stats.mostSpent}</span>
          </div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={stats.categoryData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={80}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {stats.categoryData.map((_, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
          <h3 className="font-bold text-slate-800 mb-6">Monthly Trend</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={stats.trendData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="month" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Bar dataKey="income" fill="#43A047" radius={[4, 4, 0, 0]} />
                <Bar dataKey="expense" fill="#E53935" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
};
