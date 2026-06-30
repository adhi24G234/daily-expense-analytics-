/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import { motion } from 'motion/react';
import {
  TrendingUp,
  TrendingDown,
  Info,
  Calendar,
  DollarSign,
  ChevronRight,
  TrendingUp as SavingsIcon,
  ShoppingBag,
} from 'lucide-react';
import { Transaction, CATEGORIES } from '../types';
import { formatCurrency, getPastDateString } from '../utils';
import CategoryIcon from './CategoryIcon';

interface AnalyticsProps {
  transactions: Transaction[];
}

export const Analytics: React.FC<AnalyticsProps> = ({ transactions }) => {
  const [activeRange, setActiveRange] = useState<'weekly' | 'monthly'>('weekly');
  const [hoveredWeekIndex, setHoveredWeekIndex] = useState<number | null>(null);

  // 1. Calculations: General aggregates
  const incomeTransactions = transactions.filter((t) => t.type === 'income');
  const expenseTransactions = transactions.filter((t) => t.type === 'expense');

  const totalIncome = incomeTransactions.reduce((acc, curr) => acc + curr.amount, 0);
  const totalExpense = expenseTransactions.reduce((acc, curr) => acc + curr.amount, 0);
  const savings = totalIncome - totalExpense;
  const savingsPercent = totalIncome > 0 ? (savings / totalIncome) * 100 : 0;

  // 2. Weekly Aggregation (last 4 weeks)
  const weeklyData = useMemo(() => {
    return Array.from({ length: 4 }, (_, i) => {
      const startDaysAgo = i * 7 + 6;
      const endDaysAgo = i * 7;

      // Group transactions within this week's offset
      const weekTransactions = transactions.filter((tx) => {
        const txDate = new Date(tx.date);
        const refDate = new Date('2026-06-30T08:50:52-07:00');
        const startDate = new Date(refDate);
        startDate.setDate(refDate.getDate() - startDaysAgo);
        const endDate = new Date(refDate);
        endDate.setDate(refDate.getDate() - endDaysAgo);

        // Normalize time
        startDate.setHours(0, 0, 0, 0);
        endDate.setHours(23, 59, 59, 999);
        return txDate >= startDate && txDate <= endDate;
      });

      const income = weekTransactions
        .filter((t) => t.type === 'income')
        .reduce((a, b) => a + b.amount, 0);
      const expense = weekTransactions
        .filter((t) => t.type === 'expense')
        .reduce((a, b) => a + b.amount, 0);

      return {
        label: `Wk -${i + 1}`,
        income,
        expense,
      };
    }).reverse();
  }, [transactions]);

  const maxWeeklyAmount = useMemo(() => {
    const maxVal = Math.max(...weeklyData.flatMap((w) => [w.income, w.expense]));
    return maxVal > 0 ? maxVal : 100;
  }, [weeklyData]);

  // 3. Category summaries
  const categorySummary = useMemo(() => {
    const totals = expenseTransactions.reduce((acc, curr) => {
      acc[curr.category] = (acc[curr.category] || 0) + curr.amount;
      return acc;
    }, {} as Record<string, number>);

    return Object.entries(totals)
      .map(([category, amount]) => {
        const amt = amount as number;
        const percentage = totalExpense > 0 ? (amt / totalExpense) * 100 : 0;
        const metadata = CATEGORIES.find((c) => c.name === category) || {
          id: 'other',
          name: category,
          icon: 'HelpCircle',
          color: 'slate',
          bgColor: 'bg-slate-500/10 text-slate-600 dark:text-slate-400 border-slate-500/20',
          borderColor: 'border-slate-500/10',
          type: 'expense' as const,
        };
        return {
          category,
          amount: amt,
          percentage,
          ...metadata,
        };
      })
      .sort((a, b) => b.amount - a.amount);
  }, [expenseTransactions, totalExpense]);

  // Top Insights
  const topSpentCategory = categorySummary[0];
  const totalTransactionsCount = transactions.length;

  return (
    <div className="space-y-6 pb-24 md:pb-6">
      {/* Header */}
      <div>
        <h2 className="text-2xl font-black tracking-tight text-slate-900 dark:text-white">
          Analytics Suite
        </h2>
        <p className="text-sm font-medium text-slate-500 dark:text-slate-400">
          Advanced diagnostic review of income and expenditures.
        </p>
      </div>

      {/* Grid overview */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {/* Savings Rate card */}
        <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
            Financial Health Quotient
          </h3>
          <div className="mt-5 flex items-center gap-4">
            {/* SVG Circular Dial */}
            <div className="relative h-20 w-20 flex-shrink-0">
              <svg className="h-full w-full -rotate-90" viewBox="0 0 36 36">
                <circle
                  cx="18"
                  cy="18"
                  r="15.915"
                  fill="transparent"
                  stroke="rgba(156, 163, 175, 0.08)"
                  strokeWidth="3.5"
                />
                <circle
                  cx="18"
                  cy="18"
                  r="15.915"
                  fill="transparent"
                  stroke="#4f46e5"
                  strokeWidth="3.5"
                  strokeDasharray={`${Math.max(0, Math.min(100, savingsPercent))} 100`}
                  strokeLinecap="round"
                />
              </svg>
              <div className="absolute inset-0 flex items-center justify-center font-black text-slate-800 dark:text-white text-xs">
                {savingsPercent > 0 ? `${savingsPercent.toFixed(0)}%` : '0%'}
              </div>
            </div>

            <div>
              <h4 className="text-sm font-bold text-slate-800 dark:text-slate-200">
                {savingsPercent >= 30 ? 'Excellent Savings' : savingsPercent >= 10 ? 'Healthy Margin' : 'Tight Margin'}
              </h4>
              <p className="text-xxs font-medium text-slate-400 mt-0.5">
                Target: Keep savings above 20% to achieve long term targets.
              </p>
            </div>
          </div>
        </div>

        {/* Insight - Top Category Card */}
        <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
            Top Outflow Category
          </h3>
          {topSpentCategory ? (
            <div className="mt-4 flex items-center justify-between">
              <div>
                <h4 className="text-lg font-extrabold text-slate-800 dark:text-white">
                  {topSpentCategory.category}
                </h4>
                <p className="text-xxs font-medium text-slate-400 mt-1">
                  Responsible for <span className="font-bold text-rose-500">{topSpentCategory.percentage.toFixed(0)}%</span> of total expenses.
                </p>
              </div>
              <div className={`flex h-12 w-12 items-center justify-center rounded-2xl ${topSpentCategory.bgColor}`}>
                <CategoryIcon name={topSpentCategory.icon} size={22} />
              </div>
            </div>
          ) : (
            <p className="text-xs font-semibold text-slate-400 mt-5">No expense data available.</p>
          )}
        </div>

        {/* Monthly Accumulations Card */}
        <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
            Saved Balance
          </h3>
          <div className="mt-4">
            <h4 className={`text-xl font-black ${savings >= 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'}`}>
              {formatCurrency(savings)}
            </h4>
            <div className="flex items-center gap-1 mt-1 text-xxs font-medium text-slate-400">
              <SavingsIcon size={12} className="text-indigo-500" />
              <span>Net retention from freelance & core salary</span>
            </div>
          </div>
        </div>
      </div>

      {/* Comparisons charts */}
      <div className="grid gap-6 lg:grid-cols-5">
        {/* Custom SVG Side-By-Side Bar Chart for Income vs Expenses */}
        <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 lg:col-span-3">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-slate-800 dark:text-slate-200">
                Inflow vs Outflow Comparison
              </h3>
              <p className="text-xs text-slate-400">Weekly aggregates over the last 4 weeks</p>
            </div>
            {/* Custom Range select */}
            <div className="flex rounded-lg border border-slate-100 p-0.5 dark:border-slate-800 bg-slate-50 dark:bg-slate-950">
              <button
                onClick={() => setActiveRange('weekly')}
                className={`rounded-md px-2.5 py-1 text-xxs font-bold transition-all ${
                  activeRange === 'weekly'
                    ? 'bg-white text-indigo-600 shadow-sm dark:bg-slate-800 dark:text-white'
                    : 'text-slate-400 hover:text-slate-600 dark:text-slate-500'
                }`}
              >
                Weekly
              </button>
              <button
                onClick={() => setActiveRange('monthly')}
                className={`rounded-md px-2.5 py-1 text-xxs font-bold transition-all ${
                  activeRange === 'monthly'
                    ? 'bg-white text-indigo-600 shadow-sm dark:bg-slate-800 dark:text-white'
                    : 'text-slate-400 hover:text-slate-600 dark:text-slate-500'
                }`}
              >
                Monthly
              </button>
            </div>
          </div>

          {/* SVG Multi-column bar rendering */}
          <div className="relative mt-8 flex h-52 items-end justify-between gap-4 pt-4 px-2">
            {weeklyData.map((week, index) => {
              const incomeHeightPercent = (week.income / maxWeeklyAmount) * 100;
              const expenseHeightPercent = (week.expense / maxWeeklyAmount) * 100;
              const isHovered = hoveredWeekIndex === index;

              return (
                <div
                  key={week.label}
                  className="group relative flex flex-1 flex-col items-center"
                  onMouseEnter={() => setHoveredWeekIndex(index)}
                  onMouseLeave={() => setHoveredWeekIndex(null)}
                >
                  {/* Tooltip Overlay */}
                  <div
                    className={`absolute -top-16 z-20 w-32 rounded-xl bg-slate-900 p-2 text-center text-xxs text-white shadow-xl dark:bg-slate-800 transition-all duration-150 ${
                      isHovered ? 'scale-100 opacity-100' : 'scale-75 opacity-0 pointer-events-none'
                    }`}
                  >
                    <p className="font-extrabold border-b border-slate-700 pb-1 mb-1">{week.label}</p>
                    <p className="flex justify-between font-bold text-emerald-400">
                      <span>In:</span> <span>{formatCurrency(week.income)}</span>
                    </p>
                    <p className="flex justify-between font-bold text-rose-400">
                      <span>Out:</span> <span>{formatCurrency(week.expense)}</span>
                    </p>
                  </div>

                  {/* Dual columns bars */}
                  <div className="flex w-full items-end justify-center gap-2" style={{ height: '150px' }}>
                    {/* Income Bar */}
                    <div className="relative w-3.5 h-full bg-slate-50 dark:bg-slate-950 rounded-t-sm">
                      <motion.div
                        initial={{ height: 0 }}
                        animate={{ height: `${incomeHeightPercent}%` }}
                        transition={{ duration: 0.6 }}
                        className="absolute bottom-0 w-full rounded-t-sm bg-emerald-500"
                      />
                    </div>

                    {/* Expense Bar */}
                    <div className="relative w-3.5 h-full bg-slate-50 dark:bg-slate-950 rounded-t-sm">
                      <motion.div
                        initial={{ height: 0 }}
                        animate={{ height: `${expenseHeightPercent}%` }}
                        transition={{ duration: 0.6 }}
                        className="absolute bottom-0 w-full rounded-t-sm bg-indigo-500"
                      />
                    </div>
                  </div>

                  <span className="mt-3 text-xxs font-extrabold uppercase tracking-wide text-slate-400">
                    {week.label}
                  </span>
                </div>
              );
            })}
          </div>

          {/* Color Key Guide */}
          <div className="mt-5 flex items-center justify-center gap-4 border-t border-slate-50 pt-4 dark:border-slate-800/40">
            <div className="flex items-center gap-1.5 text-xxs font-bold text-slate-400">
              <span className="h-2 w-4 rounded-full bg-emerald-500 inline-block" />
              <span>Inflow (Income)</span>
            </div>
            <div className="flex items-center gap-1.5 text-xxs font-bold text-slate-400">
              <span className="h-2 w-4 rounded-full bg-indigo-500 inline-block" />
              <span>Outflow (Expense)</span>
            </div>
          </div>
        </div>

        {/* Detailed Horizontal Ranked Allocations list */}
        <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 lg:col-span-2">
          <h3 className="text-sm font-bold text-slate-800 dark:text-slate-200">
            Ranked Allocations
          </h3>
          <p className="text-xs text-slate-400">Ranked expense totals by category</p>

          <div className="mt-5 space-y-4 max-h-56 overflow-y-auto pr-1">
            {categorySummary.length === 0 ? (
              <p className="text-xs font-semibold text-slate-400 text-center py-8">
                No expense allocations.
              </p>
            ) : (
              categorySummary.map((item, index) => (
                <div key={item.category} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="flex items-center gap-1.5 font-bold text-slate-700 dark:text-slate-300">
                      <span className="text-xxs font-black text-slate-400 w-4 inline-block">
                        #{index + 1}
                      </span>
                      <CategoryIcon name={item.icon} size={14} className="text-slate-400" />
                      {item.category}
                    </span>
                    <span className="font-extrabold text-slate-800 dark:text-slate-200">
                      {formatCurrency(item.amount)}
                    </span>
                  </div>

                  {/* Allocation slide indicator */}
                  <div className="h-1.5 w-full bg-slate-100 dark:bg-slate-800 rounded-full">
                    <div
                      className={`h-full rounded-full ${
                        item.color === 'orange' ? 'bg-orange-500' :
                        item.color === 'indigo' ? 'bg-indigo-500' :
                        item.color === 'pink' ? 'bg-pink-500' :
                        item.color === 'red' ? 'bg-red-500' :
                        item.color === 'purple' ? 'bg-purple-500' :
                        item.color === 'rose' ? 'bg-rose-500' : 'bg-slate-500'
                      }`}
                      style={{ width: `${item.percentage}%` }}
                    />
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Analytics;
