/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type TransactionType = 'income' | 'expense';

export interface Transaction {
  id: string;
  type: TransactionType;
  amount: number;
  category: string;
  date: string; // Format: YYYY-MM-DD
  note?: string;
}

export interface CategoryBudget {
  category: string;
  limit: number;
}

export interface CategoryDefinition {
  id: string;
  name: string;
  icon: string; // Lucide icon name
  color: string; // Tailwind color class suffix (e.g. 'emerald', 'red', etc.)
  bgColor: string; // Tailwind background color class (e.g., 'bg-emerald-50 text-emerald-600')
  borderColor: string;
  type: TransactionType;
}

export type ActiveTab = 'dashboard' | 'transactions' | 'analytics' | 'budgets';

export interface CurrencyConfig {
  code: string;
  symbol: string;
}

// Global default list of categories to support consistent icons and theme coloring
export const CATEGORIES: CategoryDefinition[] = [
  // Income categories
  {
    id: 'salary',
    name: 'Salary',
    icon: 'Briefcase',
    color: 'emerald',
    bgColor: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20',
    borderColor: 'border-emerald-500/10',
    type: 'income',
  },
  {
    id: 'freelance',
    name: 'Freelance',
    icon: 'Laptop',
    color: 'teal',
    bgColor: 'bg-teal-500/10 text-teal-600 dark:text-teal-400 border-teal-500/20',
    borderColor: 'border-teal-500/10',
    type: 'income',
  },
  {
    id: 'investments',
    name: 'Investments',
    icon: 'TrendingUp',
    color: 'cyan',
    bgColor: 'bg-cyan-500/10 text-cyan-600 dark:text-cyan-400 border-cyan-500/20',
    borderColor: 'border-cyan-500/10',
    type: 'income',
  },
  {
    id: 'income-other',
    name: 'Other Income',
    icon: 'PlusCircle',
    color: 'sky',
    bgColor: 'bg-sky-500/10 text-sky-600 dark:text-sky-400 border-sky-500/20',
    borderColor: 'border-sky-500/10',
    type: 'income',
  },

  // Expense categories
  {
    id: 'food',
    name: 'Food',
    icon: 'Utensils',
    color: 'orange',
    bgColor: 'bg-orange-500/10 text-orange-600 dark:text-orange-400 border-orange-500/20',
    borderColor: 'border-orange-500/10',
    type: 'expense',
  },
  {
    id: 'transport',
    name: 'Transport',
    icon: 'Car',
    color: 'indigo',
    bgColor: 'bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border-indigo-500/20',
    borderColor: 'border-indigo-500/10',
    type: 'expense',
  },
  {
    id: 'shopping',
    name: 'Shopping',
    icon: 'ShoppingBag',
    color: 'pink',
    bgColor: 'bg-pink-500/10 text-pink-600 dark:text-pink-400 border-pink-500/20',
    borderColor: 'border-pink-500/10',
    type: 'expense',
  },
  {
    id: 'bills',
    name: 'Bills',
    icon: 'CreditCard',
    color: 'red',
    bgColor: 'bg-red-500/10 text-red-600 dark:text-red-400 border-red-500/20',
    borderColor: 'border-red-500/10',
    type: 'expense',
  },
  {
    id: 'entertainment',
    name: 'Entertainment',
    icon: 'Gamepad2',
    color: 'purple',
    bgColor: 'bg-purple-500/10 text-purple-600 dark:text-purple-400 border-purple-500/20',
    borderColor: 'border-purple-500/10',
    type: 'expense',
  },
  {
    id: 'health',
    name: 'Health',
    icon: 'HeartPulse',
    color: 'rose',
    bgColor: 'bg-rose-500/10 text-rose-600 dark:text-rose-400 border-rose-500/20',
    borderColor: 'border-rose-500/10',
    type: 'expense',
  },
  {
    id: 'expense-other',
    name: 'Other Expense',
    icon: 'HelpCircle',
    color: 'slate',
    bgColor: 'bg-slate-500/10 text-slate-600 dark:text-slate-400 border-slate-500/20',
    borderColor: 'border-slate-500/10',
    type: 'expense',
  },
];
