/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { motion } from 'motion/react';
import {
  ArrowUpRight,
  ArrowDownRight,
  TrendingUp,
  Wallet,
  Plus,
  Trash2,
  Edit2,
  Calendar,
  AlertCircle,
  HelpCircle,
  PiggyBank,
} from 'lucide-react';
import { Transaction, CATEGORIES } from '../types';
import { formatCurrency, formatDate, getPastDateString } from '../utils';
import CategoryIcon from './CategoryIcon';

interface DashboardProps {
  transactions: Transaction[];
  onAddTransactionClick: () => void;
  onEditTransaction: (tx: Transaction) => void;
  onDeleteTransaction: (id: string) => void;
}

export const Dashboard: React.FC<DashboardProps> = ({
  transactions,
  onAddTransactionClick,
  onEditTransaction,
  onDeleteTransaction,
}) => {
  const [hoveredBarIndex, setHoveredBarIndex] = useState<number | null>(null);
  const [hoveredDonutCategory, setHoveredDonutCategory] = useState<string | null>(null);

  // 1. Calculations
  const incomeTransactions = transactions.filter((t) => t.type === 'income');
  const expenseTransactions = transactions.filter((t) => t.type === 'expense');

  const totalIncome = incomeTransactions.reduce((acc, curr) => acc + curr.amount, 0);
  const totalExpense = expenseTransactions.reduce((acc, curr) => acc + curr.amount, 0);
  const netSavings = totalIncome - totalExpense;

  const savingsRate = totalIncome > 0 ? (netSavings / totalIncome) * 100 : 0;

  // 2. Calculations for last 7 days bar chart (Expense trend)
  const last7Days = Array.from({ length: 7 }, (_, i) => {
    const dateStr = getPastDateString(i);
    const dayLabel = new Date(dateStr).toLocaleDateString('en-US', { weekday: 'short' });
    const amount = expenseTransactions
      .filter((t) => t.date === dateStr)
      .reduce((acc, curr) => acc + curr.amount, 0);
    return { dateStr, label: dayLabel, amount };
  }).reverse();

  const maxExpenseAmount = Math.max(...last7Days.map((d) => d.amount), 50);

  // 3. Category distribution (Expenses)
  const expenseCategoryTotals = expenseTransactions.reduce((acc, curr) => {
    acc[curr.category] = (acc[curr.category] || 0) + curr.amount;
    return acc;
  }, {} as Record<string, number>);

  const categoryBreakdown = Object.entries(expenseCategoryTotals)
    .map(([category, amount]) => {
      const amt = amount as number;
      const percentage = totalExpense > 0 ? (amt / totalExpense) * 100 : 0;
      const definition = CATEGORIES.find((cat) => cat.name === category) || {
        id: 'other',
        name: category,
        icon: 'HelpCircle',
        color: 'slate',
        bgColor: 'bg-slate-500/10 text-slate-600 dark:text-slate-400 border-slate-500/20',
        borderColor: 'border-slate-500/10',
        type: 'expense' as const,
      };
      return { category, amount: amt, percentage, ...definition };
    })
    .sort((a, b) => b.amount - a.amount);

  // 4. Budget progress (Top 3 categories)
  const topCategories = categoryBreakdown.slice(0, 3);

  // 5. Recent transactions (last 5)
  const recentTransactions = [...transactions]
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
    .slice(0, 5);

  // SVG Donut Calculations
  let accumulatedPercent = 0;
  const donutSegments = categoryBreakdown.map((item) => {
    const startPercent = accumulatedPercent;
    accumulatedPercent += item.percentage;
    return { ...item, startPercent, endPercent: accumulatedPercent };
  });

  return (
    <div className="space-y-6 pb-24 md:pb-6">
      {/* Header section with User Greeting */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-2xl font-black tracking-tight text-slate-900 dark:text-white">
            Overview
          </h2>
          <p className="text-sm font-medium text-slate-500 dark:text-slate-400">
            Keep track of your monthly spending habits.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <span className="flex items-center gap-1.5 rounded-full bg-slate-100 px-3 py-1.5 text-xs font-bold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
            <Calendar size={14} className="text-slate-400" />
            As of June 30, 2026
          </span>
        </div>
      </div>

      {/* Main Stats and Balance Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {/* Net Balance (Hero) */}
        <motion.div
          whileHover={{ y: -2 }}
          className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-indigo-900 via-slate-900 to-indigo-950 p-6 text-white shadow-xl sm:col-span-2"
        >
          {/* Subtle Background Glow */}
          <div className="absolute -right-12 -top-12 h-32 w-32 rounded-full bg-indigo-500/20 blur-2xl" />
          <div className="absolute -bottom-8 -left-8 h-24 w-24 rounded-full bg-indigo-500/10 blur-xl" />

          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-indigo-200/80">
              Total Balance
            </span>
            <div className="rounded-xl bg-white/10 p-2 text-white">
              <Wallet size={20} />
            </div>
          </div>

          <div className="mt-4">
            <h3 className="text-3xl font-extrabold tracking-tight md:text-4xl">
              {formatCurrency(netSavings)}
            </h3>
            <div className="mt-2 flex items-center gap-2 text-sm">
              <span
                className={`flex items-center gap-0.5 rounded-full px-2 py-0.5 text-xs font-bold ${
                  netSavings >= 0 ? 'bg-emerald-500/20 text-emerald-300' : 'bg-rose-500/20 text-rose-300'
                }`}
              >
                {netSavings >= 0 ? <ArrowUpRight size={14} /> : <ArrowDownRight size={14} />}
                {savingsRate.toFixed(1)}% Savings Rate
              </span>
              <span className="text-xs text-indigo-200/60">relative to total income</span>
            </div>
          </div>
        </motion.div>

        {/* Total Income Stat */}
        <motion.div
          whileHover={{ y: -2 }}
          className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Total Income
            </span>
            <div className="rounded-xl bg-emerald-500/10 p-2.5 text-emerald-600 dark:text-emerald-400">
              <ArrowUpRight size={20} />
            </div>
          </div>
          <div className="mt-4">
            <h3 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
              {formatCurrency(totalIncome)}
            </h3>
            <p className="mt-1 text-xxs font-semibold text-emerald-600 dark:text-emerald-400">
              +{incomeTransactions.length} transaction(s)
            </p>
          </div>
        </motion.div>

        {/* Total Expenses Stat */}
        <motion.div
          whileHover={{ y: -2 }}
          className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Total Expenses
            </span>
            <div className="rounded-xl bg-rose-500/10 p-2.5 text-rose-600 dark:text-rose-400">
              <ArrowDownRight size={20} />
            </div>
          </div>
          <div className="mt-4">
            <h3 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
              {formatCurrency(totalExpense)}
            </h3>
            <p className="mt-1 text-xxs font-semibold text-rose-600 dark:text-rose-400">
              -{expenseTransactions.length} transaction(s)
            </p>
          </div>
        </motion.div>
      </div>

      {/* Charts Section */}
      <div className="grid gap-6 lg:grid-cols-5">
        {/* Custom SVG Bar Chart (7-Day spending trend) */}
        <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 lg:col-span-3">
          <div className="flex items-center justify-between pb-3">
            <div>
              <h3 className="text-sm font-bold text-slate-800 dark:text-slate-200">
                Weekly Spending Trend
              </h3>
              <p className="text-xs text-slate-400">Daily expenses for the past 7 days</p>
            </div>
            <span className="text-xs font-bold text-indigo-600 dark:text-indigo-400">
              Avg: {formatCurrency(totalExpense / 30)}/day
            </span>
          </div>

          {/* SVG Bar Rendering */}
          <div className="relative mt-4 flex h-48 items-end justify-between gap-2.5 pt-6">
            {last7Days.map((day, index) => {
              const barHeightPercent = (day.amount / maxExpenseAmount) * 100;
              const isHovered = hoveredBarIndex === index;

              return (
                <div
                  key={day.dateStr}
                  className="group relative flex flex-1 flex-col items-center"
                  onMouseEnter={() => setHoveredBarIndex(index)}
                  onMouseLeave={() => setHoveredBarIndex(null)}
                >
                  {/* Hover Tooltip */}
                  <div
                    className={`absolute -top-12 z-10 rounded-lg bg-slate-900 px-2 py-1 text-xxs font-bold text-white shadow-md dark:bg-slate-800 transition-all duration-150 ${
                      isHovered ? 'scale-100 opacity-100' : 'scale-75 opacity-0'
                    }`}
                  >
                    {formatCurrency(day.amount)}
                  </div>

                  {/* SVG Rounded Bar */}
                  <div className="relative w-full overflow-hidden rounded-t-lg bg-slate-100 dark:bg-slate-800" style={{ height: '140px' }}>
                    <motion.div
                      initial={{ height: 0 }}
                      animate={{ height: `${barHeightPercent}%` }}
                      transition={{ duration: 0.6, ease: 'easeOut' }}
                      className={`absolute bottom-0 w-full rounded-t-lg transition-all ${
                        isHovered
                          ? 'bg-gradient-to-t from-indigo-700 to-indigo-500'
                          : 'bg-gradient-to-t from-indigo-500/80 to-indigo-400'
                      }`}
                    />
                  </div>

                  <span className="mt-2 text-xxs font-bold uppercase tracking-wider text-slate-400 group-hover:text-slate-600 dark:group-hover:text-slate-300">
                    {day.label}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Custom SVG Donut / Category Pie (Expense Category Summary) */}
        <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 lg:col-span-2">
          <h3 className="text-sm font-bold text-slate-800 dark:text-slate-200">
            Category Breakdown
          </h3>
          <p className="text-xs text-slate-400">Expense distribution by categories</p>

          {categoryBreakdown.length === 0 ? (
            <div className="flex h-48 flex-col items-center justify-center text-center">
              <HelpCircle className="mb-2 text-slate-300 dark:text-slate-700" size={32} />
              <p className="text-xs font-semibold text-slate-400">No expense records</p>
            </div>
          ) : (
            <div className="mt-4 flex flex-col items-center gap-4 sm:flex-row sm:justify-around lg:flex-col xl:flex-row">
              {/* Custom SVG Circular Donut Chart */}
              <div className="relative h-32 w-32 flex-shrink-0">
                <svg className="h-full w-full -rotate-90" viewBox="0 0 36 36">
                  {/* Background Circle */}
                  <circle
                    cx="18"
                    cy="18"
                    r="15.915"
                    fill="transparent"
                    stroke="rgba(156, 163, 175, 0.08)"
                    strokeWidth="3.2"
                  />
                  {/* Dynamic Segments */}
                  {donutSegments.map((segment) => {
                    const radius = 15.915;
                    const circumference = 2 * Math.PI * radius;
                    const strokeDash = (segment.percentage * circumference) / 100;
                    const strokeOffset = circumference - (segment.startPercent * circumference) / 100;

                    // Match theme colors
                    let strokeColor = '#6366f1'; // Default Indigo
                    if (segment.color === 'orange') strokeColor = '#f97316';
                    if (segment.color === 'indigo') strokeColor = '#6366f1';
                    if (segment.color === 'pink') strokeColor = '#ec4899';
                    if (segment.color === 'red') strokeColor = '#ef4444';
                    if (segment.color === 'purple') strokeColor = '#a855f7';
                    if (segment.color === 'rose') strokeColor = '#f43f5e';
                    if (segment.color === 'slate') strokeColor = '#64748b';

                    const isSelected = hoveredDonutCategory === segment.category;

                    return (
                      <motion.circle
                        key={segment.category}
                        cx="18"
                        cy="18"
                        r={radius}
                        fill="transparent"
                        stroke={strokeColor}
                        strokeWidth={isSelected ? '4.2' : '3.2'}
                        strokeDasharray={`${strokeDash} ${circumference}`}
                        strokeDashoffset={strokeOffset}
                        strokeLinecap="round"
                        onMouseEnter={() => setHoveredDonutCategory(segment.category)}
                        onMouseLeave={() => setHoveredDonutCategory(null)}
                        className="transition-all duration-150 cursor-pointer"
                        initial={{ strokeDasharray: `0 ${circumference}` }}
                        animate={{ strokeDasharray: `${strokeDash} ${circumference}` }}
                        transition={{ duration: 0.8, ease: 'easeInOut' }}
                      />
                    );
                  })}
                </svg>

                {/* Donut Center Label */}
                <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                  <span className="text-xxs font-bold uppercase tracking-wider text-slate-400">
                    Total Spent
                  </span>
                  <span className="text-xs font-black text-slate-800 dark:text-white">
                    {formatCurrency(totalExpense)}
                  </span>
                </div>
              </div>

              {/* Chart Legend */}
              <div className="flex-1 space-y-2 w-full max-w-xs">
                {categoryBreakdown.slice(0, 4).map((item) => {
                  const isSelected = hoveredDonutCategory === item.category;
                  return (
                    <div
                      key={item.category}
                      className={`flex items-center justify-between rounded-lg p-1.5 transition-colors ${
                        isSelected ? 'bg-slate-50 dark:bg-slate-800/40' : ''
                      }`}
                      onMouseEnter={() => setHoveredDonutCategory(item.category)}
                      onMouseLeave={() => setHoveredDonutCategory(null)}
                    >
                      <div className="flex items-center gap-2">
                        <span className={`inline-block h-2.5 w-2.5 rounded-full`} style={{
                          backgroundColor:
                            item.color === 'orange' ? '#f97316' :
                            item.color === 'indigo' ? '#6366f1' :
                            item.color === 'pink' ? '#ec4899' :
                            item.color === 'red' ? '#ef4444' :
                            item.color === 'purple' ? '#a855f7' :
                            item.color === 'rose' ? '#f43f5e' : '#64748b'
                        }} />
                        <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                          {item.category}
                        </span>
                      </div>
                      <span className="text-xs font-extrabold text-slate-800 dark:text-slate-200">
                        {item.percentage.toFixed(0)}%
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Bottom Row - Progress Limits and Recent Entries */}
      <div className="grid gap-6 lg:grid-cols-5">
        {/* Top Expenses Budget progress meters */}
        <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 lg:col-span-2">
          <h3 className="text-sm font-bold text-slate-800 dark:text-slate-200">
            Monthly Expense Shares
          </h3>
          <p className="text-xs text-slate-400">Heaviest spending categories this month</p>

          {topCategories.length === 0 ? (
            <div className="flex h-40 flex-col items-center justify-center text-center">
              <PiggyBank className="mb-2 text-slate-300 dark:text-slate-700" size={32} />
              <p className="text-xs font-semibold text-slate-400">Save money! No expenses logged.</p>
            </div>
          ) : (
            <div className="mt-5 space-y-4">
              {topCategories.map((cat) => (
                <div key={cat.category} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <div className="flex items-center gap-1.5 font-bold text-slate-700 dark:text-slate-300">
                      <CategoryIcon name={cat.icon} size={15} className="text-slate-400" />
                      {cat.category}
                    </div>
                    <span className="font-semibold text-slate-500">
                      {formatCurrency(cat.amount)} ({cat.percentage.toFixed(0)}%)
                    </span>
                  </div>
                  {/* Simple Elegant Progress Meter */}
                  <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${cat.percentage}%` }}
                      transition={{ duration: 0.6, ease: 'easeOut' }}
                      className={`h-full rounded-full ${
                        cat.color === 'orange' ? 'bg-orange-500' :
                        cat.color === 'indigo' ? 'bg-indigo-500' :
                        cat.color === 'pink' ? 'bg-pink-500' :
                        cat.color === 'red' ? 'bg-red-500' :
                        cat.color === 'purple' ? 'bg-purple-500' :
                        cat.color === 'rose' ? 'bg-rose-500' : 'bg-slate-500'
                      }`}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Recent Transactions List with CRUD actions */}
        <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 lg:col-span-3">
          <div className="flex items-center justify-between pb-3">
            <div>
              <h3 className="text-sm font-bold text-slate-800 dark:text-slate-200">
                Recent Activities
              </h3>
              <p className="text-xs text-slate-400">Quick view of your latest entries</p>
            </div>
          </div>

          {recentTransactions.length === 0 ? (
            <div className="flex h-40 flex-col items-center justify-center text-center">
              <AlertCircle className="mb-2 text-slate-300 dark:text-slate-700" size={32} />
              <p className="text-xs font-semibold text-slate-400">No activity yet</p>
              <button
                onClick={onAddTransactionClick}
                className="mt-3 flex items-center gap-1 rounded-lg bg-indigo-50 px-3 py-1.5 text-xs font-bold text-indigo-600 hover:bg-indigo-100 transition-all dark:bg-indigo-950/30 dark:text-indigo-400"
              >
                <Plus size={14} /> Log Entry
              </button>
            </div>
          ) : (
            <div className="divide-y divide-slate-100 dark:divide-slate-800/40">
              {recentTransactions.map((tx) => {
                const catDef = CATEGORIES.find((c) => c.name === tx.category) || {
                  icon: 'HelpCircle',
                  bgColor: 'bg-slate-100 text-slate-500',
                };
                const isExpense = tx.type === 'expense';

                return (
                  <motion.div
                    key={tx.id}
                    layoutId={tx.id}
                    className="group flex items-center justify-between py-3 transition-all hover:bg-slate-50/50 dark:hover:bg-slate-800/20"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      {/* Icon */}
                      <div className={`flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-xl ${catDef.bgColor}`}>
                        <CategoryIcon name={catDef.icon} size={17} />
                      </div>

                      {/* Info */}
                      <div className="min-w-0">
                        <h4 className="text-xs font-bold text-slate-900 dark:text-white truncate">
                          {tx.note || tx.category}
                        </h4>
                        <div className="flex items-center gap-1.5 mt-0.5">
                          <span className="text-xxs font-bold text-slate-400 uppercase tracking-wide">
                            {tx.category}
                          </span>
                          <span className="text-slate-300 dark:text-slate-700 text-xxs">•</span>
                          <span className="text-xxs font-medium text-slate-400">
                            {formatDate(tx.date)}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Amount & Actions */}
                    <div className="flex items-center gap-3">
                      <span
                        className={`text-xs font-extrabold ${
                          isExpense ? 'text-rose-600 dark:text-rose-400' : 'text-emerald-600 dark:text-emerald-400'
                        }`}
                      >
                        {isExpense ? '-' : '+'}
                        {formatCurrency(tx.amount)}
                      </span>

                      {/* Action buttons (revealed on hover/group) */}
                      <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity duration-150">
                        <button
                          onClick={() => onEditTransaction(tx)}
                          className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-indigo-600 dark:hover:bg-slate-800 dark:hover:text-indigo-400 transition-colors"
                          title="Edit"
                        >
                          <Edit2 size={13} />
                        </button>
                        <button
                          onClick={() => onDeleteTransaction(tx.id)}
                          className="rounded-lg p-1 text-slate-400 hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-950/40 dark:hover:text-rose-400 transition-colors"
                          title="Delete"
                        >
                          <Trash2 size={13} />
                        </button>
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
