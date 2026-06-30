/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Wallet,
  AlertTriangle,
  Plus,
  CheckCircle2,
  DollarSign,
  TrendingDown,
  Info,
} from 'lucide-react';
import { Transaction, CategoryBudget, CATEGORIES } from '../types';
import { formatCurrency } from '../utils';
import CategoryIcon from './CategoryIcon';

interface BudgetLimitsProps {
  budgets: CategoryBudget[];
  transactions: Transaction[];
  onSaveBudget: (category: string, limit: number) => void;
}

export const BudgetLimits: React.FC<BudgetLimitsProps> = ({
  budgets,
  transactions,
  onSaveBudget,
}) => {
  const [selectedCategory, setSelectedCategory] = useState('');
  const [limitInput, setLimitInput] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  // 1. Calculations: Sum expenses by category
  const expenseTransactions = transactions.filter((t) => t.type === 'expense');

  const expenseCategoryTotals = expenseTransactions.reduce((acc, curr) => {
    acc[curr.category] = (acc[curr.category] || 0) + curr.amount;
    return acc;
  }, {} as Record<string, number>);

  // 2. Map budgets to current actuals
  const budgetUtilization = budgets.map((b) => {
    const actualSpent = expenseCategoryTotals[b.category] || 0;
    const remaining = b.limit - actualSpent;
    const percentSpent = b.limit > 0 ? (actualSpent / b.limit) * 100 : 0;
    const catMetadata = CATEGORIES.find((cat) => cat.name === b.category) || {
      icon: 'HelpCircle',
      color: 'slate',
      bgColor: 'bg-slate-100 text-slate-500',
    };

    return {
      ...b,
      actualSpent,
      remaining,
      percentSpent,
      ...catMetadata,
    };
  });

  // 3. Find budgets currently exceeded (>100%) or close to limit (>85%)
  const alerts = budgetUtilization.filter((b) => b.percentSpent >= 85);

  // 4. Form submit to update/add budget
  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!selectedCategory) {
      setErrorMsg('Please select a category.');
      return;
    }

    const parsedLimit = parseFloat(limitInput);
    if (isNaN(parsedLimit) || parsedLimit <= 0) {
      setErrorMsg('Please enter a valid budget limit greater than 0.');
      return;
    }

    onSaveBudget(selectedCategory, parsedLimit);
    setSuccessMsg(`Budget for ${selectedCategory} set successfully!`);
    setSelectedCategory('');
    setLimitInput('');
    setErrorMsg('');

    // Clear success banner after 3 seconds
    setTimeout(() => {
      setSuccessMsg('');
    }, 3500);
  };

  // Only show expense categories for budget limits
  const expenseCategoriesList = CATEGORIES.filter((c) => c.type === 'expense');

  return (
    <div className="space-y-6 pb-24 md:pb-6">
      {/* Header */}
      <div>
        <h2 className="text-2xl font-black tracking-tight text-slate-900 dark:text-white">
          Category Budgets
        </h2>
        <p className="text-sm font-medium text-slate-500 dark:text-slate-400">
          Establish spending limits per category and trigger overspending guards.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Left Column: Set Budget Form & Live alerts list */}
        <div className="space-y-6 lg:col-span-1">
          {/* Create/Update Card */}
          <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <h3 className="text-sm font-bold text-slate-800 dark:text-slate-200">
              Set Category Target
            </h3>
            <p className="text-xs text-slate-400">Specify or update a monthly spending ceiling</p>

            <form onSubmit={handleFormSubmit} className="mt-5 space-y-4">
              {/* Success/Error Toast */}
              <AnimatePresence mode="wait">
                {successMsg && (
                  <motion.div
                    initial={{ opacity: 0, y: -5 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    className="flex items-center gap-2 rounded-xl bg-emerald-50 border border-emerald-100 p-3 text-xs font-semibold text-emerald-600 dark:bg-emerald-950/20 dark:border-emerald-900/30 dark:text-emerald-400"
                  >
                    <CheckCircle2 size={16} />
                    <span>{successMsg}</span>
                  </motion.div>
                )}
                {errorMsg && (
                  <motion.div
                    initial={{ opacity: 0, y: -5 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    className="flex items-center gap-2 rounded-xl bg-rose-50 border border-rose-100 p-3 text-xs font-semibold text-rose-600 dark:bg-rose-950/20 dark:border-rose-900/30 dark:text-rose-400"
                  >
                    <AlertTriangle size={16} />
                    <span>{errorMsg}</span>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Category Select */}
              <div>
                <label className="text-xxs font-bold uppercase tracking-wider text-slate-400">
                  Select Category
                </label>
                <div className="relative mt-1.5">
                  <select
                    value={selectedCategory}
                    onChange={(e) => setSelectedCategory(e.target.value)}
                    className="block w-full appearance-none rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 pr-8 text-xs font-semibold text-slate-700 outline-none transition-all focus:border-indigo-500 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-300"
                  >
                    <option value="">Choose category...</option>
                    {expenseCategoriesList.map((c) => (
                      <option key={c.id} value={c.name}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                  <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-3 text-slate-400">
                    <CategoryIcon name="ChevronDown" size={14} />
                  </div>
                </div>
              </div>

              {/* Limit input */}
              <div>
                <label className="text-xxs font-bold uppercase tracking-wider text-slate-400">
                  Monthly Limit ($)
                </label>
                <div className="relative mt-1.5">
                  <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3 text-slate-400">
                    <DollarSign size={14} />
                  </div>
                  <input
                    type="number"
                    step="5"
                    min="1"
                    placeholder="E.g. 500"
                    value={limitInput}
                    onChange={(e) => setLimitInput(e.target.value)}
                    className="block w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-8 pr-4 text-xs font-semibold text-slate-800 outline-none transition-all focus:border-indigo-500 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="flex w-full items-center justify-center gap-1.5 rounded-xl bg-slate-900 py-3 text-xs font-bold text-white transition-all hover:bg-slate-800 dark:bg-indigo-600 dark:hover:bg-indigo-500"
              >
                <Plus size={16} /> Save Limit
              </button>
            </form>
          </div>

          {/* Active alerts panel */}
          {alerts.length > 0 && (
            <div className="rounded-2xl border border-rose-100 bg-rose-50/50 p-5 dark:border-rose-950/20 dark:bg-rose-950/10">
              <div className="flex items-center gap-2 text-rose-700 dark:text-rose-400">
                <AlertTriangle size={18} />
                <h3 className="text-xs font-bold uppercase tracking-wider">
                  Spending Warnings ({alerts.length})
                </h3>
              </div>
              <div className="mt-3 space-y-2.5">
                {alerts.map((al) => {
                  const isExceeded = al.percentSpent >= 100;
                  return (
                    <div key={al.category} className="text-xxs font-semibold">
                      <span className="font-extrabold text-slate-700 dark:text-slate-200">
                        {al.category}
                      </span>{' '}
                      is {isExceeded ? 'overdrawn by' : 'approaching limit, spent'}{' '}
                      <span className={isExceeded ? 'text-rose-600 dark:text-rose-400 font-extrabold' : 'text-amber-600 dark:text-amber-400 font-extrabold'}>
                        {al.percentSpent.toFixed(0)}%
                      </span>{' '}
                      ({formatCurrency(al.actualSpent)} / {formatCurrency(al.limit)}).
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* Right Column: Live budgets monitor list */}
        <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 lg:col-span-2">
          <h3 className="text-sm font-bold text-slate-800 dark:text-slate-200">
            Current Budget Utilizations
          </h3>
          <p className="text-xs text-slate-400">Comparison of monthly targets vs actual outflows</p>

          <div className="mt-6 space-y-5">
            {budgetUtilization.length === 0 ? (
              <div className="flex h-60 flex-col items-center justify-center text-center">
                <Info className="mb-2 text-slate-300 dark:text-slate-700" size={32} />
                <p className="text-xs font-semibold text-slate-400">No category limits defined yet.</p>
              </div>
            ) : (
              budgetUtilization.map((bud) => {
                const isOver = bud.percentSpent >= 100;
                const isWarning = bud.percentSpent >= 75 && bud.percentSpent < 100;

                // Color of progress indicators
                let barColorClass = 'bg-emerald-500';
                if (isOver) barColorClass = 'bg-rose-500';
                else if (isWarning) barColorClass = 'bg-amber-500';

                return (
                  <div key={bud.category} className="space-y-1.5">
                    {/* Label/Header info */}
                    <div className="flex items-center justify-between text-xs">
                      <div className="flex items-center gap-2">
                        <div className={`flex h-8 w-8 items-center justify-center rounded-lg ${bud.bgColor}`}>
                          <CategoryIcon name={bud.icon} size={15} />
                        </div>
                        <div>
                          <h4 className="font-bold text-slate-800 dark:text-white">
                            {bud.category}
                          </h4>
                          <span className="text-xxs font-medium text-slate-400">
                            {formatCurrency(Math.max(0, bud.remaining))} left
                          </span>
                        </div>
                      </div>

                      {/* Figures */}
                      <div className="text-right">
                        <span className="font-extrabold text-slate-800 dark:text-slate-200">
                          {formatCurrency(bud.actualSpent)}
                        </span>
                        <span className="text-slate-400 mx-1">/</span>
                        <span className="font-medium text-slate-400">
                          {formatCurrency(bud.limit)}
                        </span>
                        <div className={`text-xxs font-black mt-0.5 ${isOver ? 'text-rose-600 dark:text-rose-400' : isWarning ? 'text-amber-600 dark:text-amber-400' : 'text-emerald-600 dark:text-emerald-400'}`}>
                          {bud.percentSpent.toFixed(0)}% Utilized
                        </div>
                      </div>
                    </div>

                    {/* Progress Slider */}
                    <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${Math.min(100, bud.percentSpent)}%` }}
                        transition={{ duration: 0.6, ease: 'easeOut' }}
                        className={`h-full rounded-full ${barColorClass}`}
                      />
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default BudgetLimits;
