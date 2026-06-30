/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Transaction, CategoryBudget } from './types';

// Helper to get past dates relative to today
export function getPastDateString(daysAgo: number): string {
  const date = new Date('2026-06-30T08:50:47-07:00'); // Use current system reference date
  date.setDate(date.getDate() - daysAgo);
  return date.toISOString().split('T')[0];
}

// Generate realistic seed transactions
export const DEFAULT_TRANSACTIONS: Transaction[] = [
  {
    id: 'tx-1',
    type: 'income',
    amount: 4500,
    category: 'Salary',
    date: getPastDateString(28),
    note: 'Monthly salary credit',
  },
  {
    id: 'tx-2',
    type: 'income',
    amount: 750,
    category: 'Freelance',
    date: getPastDateString(14),
    note: 'SaaS landing page project',
  },
  {
    id: 'tx-3',
    type: 'expense',
    amount: 112.5,
    category: 'Food',
    date: getPastDateString(1),
    note: 'Weekly grocery run',
  },
  {
    id: 'tx-4',
    type: 'expense',
    amount: 24,
    category: 'Transport',
    date: getPastDateString(2),
    note: 'Ride to downtown office',
  },
  {
    id: 'tx-5',
    type: 'expense',
    amount: 145,
    category: 'Bills',
    date: getPastDateString(18),
    note: 'Electricity bill',
  },
  {
    id: 'tx-6',
    type: 'expense',
    amount: 15.99,
    category: 'Entertainment',
    date: getPastDateString(16),
    note: 'Streaming sub',
  },
  {
    id: 'tx-7',
    type: 'expense',
    amount: 55,
    category: 'Health',
    date: getPastDateString(25),
    note: 'Gym membership',
  },
  {
    id: 'tx-8',
    type: 'expense',
    amount: 85.4,
    category: 'Food',
    date: getPastDateString(3),
    note: 'Dinner at Bistro',
  },
  {
    id: 'tx-9',
    type: 'expense',
    amount: 4.8,
    category: 'Food',
    date: getPastDateString(0),
    note: 'Morning double espresso',
  },
  {
    id: 'tx-10',
    type: 'expense',
    amount: 120,
    category: 'Shopping',
    date: getPastDateString(5),
    note: 'Leather shoes',
  },
  {
    id: 'tx-11',
    type: 'expense',
    amount: 42,
    category: 'Transport',
    date: getPastDateString(4),
    note: 'Gas tank refill',
  },
  {
    id: 'tx-12',
    type: 'income',
    amount: 320,
    category: 'Freelance',
    date: getPastDateString(3),
    note: 'E-commerce consulting hour',
  },
  {
    id: 'tx-13',
    type: 'expense',
    amount: 75,
    category: 'Health',
    date: getPastDateString(12),
    note: 'Dental consultation',
  },
  {
    id: 'tx-14',
    type: 'expense',
    amount: 28,
    category: 'Entertainment',
    date: getPastDateString(1),
    note: 'Cinema night out',
  },
  {
    id: 'tx-15',
    type: 'expense',
    amount: 65,
    category: 'Bills',
    date: getPastDateString(19),
    note: 'Fiber internet bill',
  },
  {
    id: 'tx-16',
    type: 'expense',
    amount: 38,
    category: 'Shopping',
    date: getPastDateString(8),
    note: 'Hardcover sci-fi books',
  },
  {
    id: 'tx-17',
    type: 'income',
    amount: 150,
    category: 'Investments',
    date: getPastDateString(10),
    note: 'Stock dividend payment',
  }
];

// Default budgets
export const DEFAULT_BUDGETS: CategoryBudget[] = [
  { category: 'Food', limit: 450 },
  { category: 'Transport', limit: 150 },
  { category: 'Shopping', limit: 300 },
  { category: 'Bills', limit: 600 },
  { category: 'Entertainment', limit: 200 },
  { category: 'Health', limit: 200 },
  { category: 'Other Expense', limit: 100 },
];

// Currency formatters
export function formatCurrency(amount: number, symbol: string = '$'): string {
  return `${symbol}${amount.toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

// Format date into human-readable string
export function formatDate(dateStr: string): string {
  const [year, month, day] = dateStr.split('-').map(Number);
  const date = new Date(year, month - 1, day);
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

// Generate unique ID
export function generateId(): string {
  return 'tx-' + Math.random().toString(36).substring(2, 11);
}

// Class name merger helper (fallback in case we don't have clsx/tailwind-merge)
export function cn(...classes: (string | undefined | null | boolean)[]): string {
  return classes.filter(Boolean).join(' ');
}
