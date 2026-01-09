
export type TransactionType = 'INCOME' | 'EXPENSE';

export enum Category {
  Food = 'Food',
  Travel = 'Travel',
  Shopping = 'Shopping',
  Rent = 'Rent',
  Health = 'Health',
  Salary = 'Salary',
  Investment = 'Investment',
  Other = 'Other'
}

export interface Transaction {
  id: string;
  type: TransactionType;
  amount: number;
  category: Category;
  date: string;
  paymentMethod?: string;
  note?: string;
}

export interface Budget {
  limitAmount: number;
  period: 'WEEKLY' | 'MONTHLY';
}

export interface UserProfile {
  name: string;
  incomeRange: string;
  currency: string;
}

export interface FinanceState {
  transactions: Transaction[];
  budget: Budget;
  profile: UserProfile;
}
