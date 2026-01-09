
import { Category } from './types';

export const APP_COLORS = {
  primary: '#1976D2', // Blue
  accent: '#43A047',  // Green
  warning: '#E53935', // Red
  background: '#F5F5F5' // Light Gray
};

export const CATEGORY_ICONS: Record<Category, string> = {
  [Category.Food]: '🍴',
  [Category.Travel]: '🚗',
  [Category.Shopping]: '🛍️',
  [Category.Rent]: '🏠',
  [Category.Health]: '💊',
  [Category.Salary]: '💰',
  [Category.Investment]: '📈',
  [Category.Other]: '📦'
};

export const CURRENCIES = [
  { code: 'USD', symbol: '$' },
  { code: 'EUR', symbol: '€' },
  { code: 'GBP', symbol: '£' },
  { code: 'INR', symbol: '₹' },
  { code: 'JPY', symbol: '¥' }
];
