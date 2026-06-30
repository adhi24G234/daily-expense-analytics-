/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Search,
  Filter,
  Download,
  Trash2,
  Edit2,
  X,
  Plus,
  ArrowUpRight,
  ArrowDownRight,
  ChevronDown,
  Info,
} from 'lucide-react';
import { Transaction, CATEGORIES, TransactionType } from '../types';
import { formatCurrency, formatDate } from '../utils';
import CategoryIcon from './CategoryIcon';

interface TransactionsProps {
  transactions: Transaction[];
  onAddTransactionClick: () => void;
  onEditTransaction: (tx: Transaction) => void;
  onDeleteTransaction: (id: string) => void;
}

type SortField = 'date' | 'amount';
type SortOrder = 'asc' | 'desc';
type DateFilterRange = 'all' | '7days' | '30days' | 'thisMonth';

export const Transactions: React.FC<TransactionsProps> = ({
  transactions,
  onAddTransactionClick,
  onEditTransaction,
  onDeleteTransaction,
}) => {
  // Filters & State
  const [searchTerm, setSearchTerm] = useState('');
  const [typeFilter, setTypeFilter] = useState<'all' | TransactionType>('all');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [dateFilter, setDateFilter] = useState<DateFilterRange>('all');
  const [sortField, setSortField] = useState<SortField>('date');
  const [sortOrder, setSortOrder] = useState<SortOrder>('desc');

  // Categories present in actual list to filter from
  const availableCategories = useMemo(() => {
    const list = new Set(transactions.map((t) => t.category));
    return Array.from(list);
  }, [transactions]);

  // Filtering Logic
  const filteredTransactions = useMemo(() => {
    return transactions
      .filter((tx) => {
        // Search Term Filter
        const matchesSearch =
          (tx.note || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
          tx.category.toLowerCase().includes(searchTerm.toLowerCase());

        // Type Filter
        const matchesType = typeFilter === 'all' || tx.type === typeFilter;

        // Category Filter
        const matchesCategory = categoryFilter === 'all' || tx.category === categoryFilter;

        // Date Presets Filter
        let matchesDate = true;
        const txDate = new Date(tx.date);
        const refDate = new Date('2026-06-30T08:50:52-07:00'); // Consistent system time reference

        if (dateFilter === '7days') {
          const sevenDaysAgo = new Date(refDate);
          sevenDaysAgo.setDate(refDate.getDate() - 7);
          matchesDate = txDate >= sevenDaysAgo;
        } else if (dateFilter === '30days') {
          const thirtyDaysAgo = new Date(refDate);
          thirtyDaysAgo.setDate(refDate.getDate() - 30);
          matchesDate = txDate >= thirtyDaysAgo;
        } else if (dateFilter === 'thisMonth') {
          matchesDate =
            txDate.getMonth() === refDate.getMonth() &&
            txDate.getFullYear() === refDate.getFullYear();
        }

        return matchesSearch && matchesType && matchesCategory && matchesDate;
      })
      .sort((a, b) => {
        let valueA: any = a[sortField];
        let valueB: any = b[sortField];

        if (sortField === 'date') {
          valueA = new Date(a.date).getTime();
          valueB = new Date(b.date).getTime();
        }

        if (sortOrder === 'desc') {
          return valueB - valueA;
        } else {
          return valueA - valueB;
        }
      });
  }, [transactions, searchTerm, typeFilter, categoryFilter, dateFilter, sortField, sortOrder]);

  // Reset Filters helper
  const handleResetFilters = () => {
    setSearchTerm('');
    setTypeFilter('all');
    setCategoryFilter('all');
    setDateFilter('all');
    setSortField('date');
    setSortOrder('desc');
  };

  // CSV Exporter
  const handleExportCSV = () => {
    if (filteredTransactions.length === 0) return;

    // Build headers and row contents
    const headers = ['ID', 'Type', 'Amount', 'Category', 'Date', 'Note'];
    const rows = filteredTransactions.map((tx) => [
      tx.id,
      tx.type,
      tx.amount,
      tx.category,
      tx.date,
      `"${tx.note || ''}"`,
    ]);

    const csvContent =
      'data:text/csv;charset=utf-8,' +
      [headers.join(','), ...rows.map((e) => e.join(','))].join('\n');

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `SpendWise_Export_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-6 pb-24 md:pb-6">
      {/* Page Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-2xl font-black tracking-tight text-slate-900 dark:text-white">
            Transactions
          </h2>
          <p className="text-sm font-medium text-slate-500 dark:text-slate-400">
            Search, filter, and audit all logs.
          </p>
        </div>
        <div className="flex items-center gap-2">
          {/* CSV Export Button */}
          <button
            onClick={handleExportCSV}
            disabled={filteredTransactions.length === 0}
            className="flex items-center gap-2 rounded-xl border border-slate-100 bg-white px-4 py-2.5 text-xs font-bold text-slate-600 transition-all hover:bg-slate-50 hover:text-slate-900 disabled:cursor-not-allowed disabled:opacity-40 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800/80"
          >
            <Download size={14} />
            <span>Export CSV</span>
          </button>
          <button
            onClick={onAddTransactionClick}
            className="flex items-center gap-1.5 rounded-xl bg-slate-900 px-4 py-2.5 text-xs font-extrabold text-white transition-all hover:bg-slate-800 dark:bg-indigo-600 dark:hover:bg-indigo-500"
          >
            <Plus size={14} />
            <span>Add Log</span>
          </button>
        </div>
      </div>

      {/* Advanced Filter Toolbar */}
      <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {/* Search Input */}
          <div className="relative lg:col-span-2">
            <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3 text-slate-400">
              <Search size={16} />
            </div>
            <input
              type="text"
              placeholder="Search by description, note or keyword..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="block w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-9 pr-4 text-xs font-medium text-slate-800 outline-none transition-all focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
            />
            {searchTerm && (
              <button
                onClick={() => setSearchTerm('')}
                className="absolute inset-y-0 right-0 flex items-center pr-3 text-slate-400 hover:text-slate-600"
              >
                <X size={14} />
              </button>
            )}
          </div>

          {/* Type Filter Dropdown */}
          <div className="relative">
            <select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value as any)}
              className="block w-full appearance-none rounded-xl border border-slate-200 bg-white px-3 py-2.5 pr-8 text-xs font-semibold text-slate-700 outline-none transition-all focus:border-indigo-500 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-300"
            >
              <option value="all">All Types</option>
              <option value="expense">Expense Only</option>
              <option value="income">Income Only</option>
            </select>
            <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-3 text-slate-400">
              <ChevronDown size={14} />
            </div>
          </div>

          {/* Category Filter Dropdown */}
          <div className="relative">
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="block w-full appearance-none rounded-xl border border-slate-200 bg-white px-3 py-2.5 pr-8 text-xs font-semibold text-slate-700 outline-none transition-all focus:border-indigo-500 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-300"
            >
              <option value="all">All Categories</option>
              {availableCategories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
            <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-3 text-slate-400">
              <ChevronDown size={14} />
            </div>
          </div>

          {/* Date range Filter Dropdown */}
          <div className="relative">
            <select
              value={dateFilter}
              onChange={(e) => setDateFilter(e.target.value as any)}
              className="block w-full appearance-none rounded-xl border border-slate-200 bg-white px-3 py-2.5 pr-8 text-xs font-semibold text-slate-700 outline-none transition-all focus:border-indigo-500 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-300"
            >
              <option value="all">All Time</option>
              <option value="7days">Last 7 Days</option>
              <option value="30days">Last 30 Days</option>
              <option value="thisMonth">This Month</option>
            </select>
            <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-3 text-slate-400">
              <ChevronDown size={14} />
            </div>
          </div>
        </div>

        {/* Sorting and Results count bar */}
        <div className="mt-4 flex flex-col justify-between border-t border-slate-100 pt-4 gap-2 sm:flex-row sm:items-center dark:border-slate-800">
          <div className="text-xxs font-extrabold text-slate-400 uppercase tracking-widest">
            Showing {filteredTransactions.length} of {transactions.length} entries
          </div>

          {/* Sort Controller */}
          <div className="flex items-center gap-3">
            <span className="text-xs font-medium text-slate-400">Sort by:</span>
            <div className="flex rounded-lg border border-slate-100 p-0.5 dark:border-slate-800 bg-slate-50 dark:bg-slate-950">
              <button
                onClick={() => {
                  if (sortField === 'date') {
                    setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
                  } else {
                    setSortField('date');
                    setSortOrder('desc');
                  }
                }}
                className={`rounded-md px-2.5 py-1 text-xxs font-bold transition-all ${
                  sortField === 'date'
                    ? 'bg-white text-indigo-600 shadow-sm dark:bg-slate-800 dark:text-white'
                    : 'text-slate-400 hover:text-slate-600 dark:text-slate-500'
                }`}
              >
                Date {sortField === 'date' && (sortOrder === 'asc' ? '↑' : '↓')}
              </button>
              <button
                onClick={() => {
                  if (sortField === 'amount') {
                    setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
                  } else {
                    setSortField('amount');
                    setSortOrder('desc');
                  }
                }}
                className={`rounded-md px-2.5 py-1 text-xxs font-bold transition-all ${
                  sortField === 'amount'
                    ? 'bg-white text-indigo-600 shadow-sm dark:bg-slate-800 dark:text-white'
                    : 'text-slate-400 hover:text-slate-600 dark:text-slate-500'
                }`}
              >
                Amount {sortField === 'amount' && (sortOrder === 'asc' ? '↑' : '↓')}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Grid List Table */}
      {filteredTransactions.length === 0 ? (
        <div className="flex h-72 flex-col items-center justify-center rounded-2xl border border-dashed border-slate-200 bg-white p-6 text-center dark:border-slate-800 dark:bg-slate-900">
          <div className="rounded-full bg-slate-100 p-4 text-slate-400 dark:bg-slate-800 dark:text-slate-500">
            <Info size={28} />
          </div>
          <h3 className="mt-4 text-sm font-bold text-slate-800 dark:text-slate-200">
            No matching transactions found
          </h3>
          <p className="mt-1 text-xs text-slate-400">
            Try adjusting your search keywords, filters, or custom range options.
          </p>
          <button
            onClick={handleResetFilters}
            className="mt-4 rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-bold text-indigo-600 hover:bg-indigo-50 dark:border-slate-800 dark:bg-slate-950 dark:text-indigo-400 dark:hover:bg-slate-900"
          >
            Clear All Filters
          </button>
        </div>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
          {/* Table Header (Desktop) */}
          <div className="hidden grid-cols-12 gap-2 border-b border-slate-100 bg-slate-50 px-6 py-3.5 text-xxs font-bold uppercase tracking-wider text-slate-400 dark:border-slate-800/40 dark:bg-slate-800/20 md:grid">
            <div className="col-span-5">Activity / Category</div>
            <div className="col-span-2">Date</div>
            <div className="col-span-2">Type</div>
            <div className="col-span-2 text-right">Amount</div>
            <div className="col-span-1 text-right">Actions</div>
          </div>

          {/* Table Body */}
          <div className="divide-y divide-slate-100 dark:divide-slate-800/40">
            <AnimatePresence initial={false}>
              {filteredTransactions.map((tx) => {
                const catDef = CATEGORIES.find((c) => c.name === tx.category) || {
                  icon: 'HelpCircle',
                  bgColor: 'bg-slate-100 text-slate-500',
                };
                const isExpense = tx.type === 'expense';

                return (
                  <motion.div
                    key={tx.id}
                    layoutId={tx.id}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.15 }}
                    className="group grid grid-cols-12 gap-2 px-6 py-4 items-center transition-colors hover:bg-slate-50/50 dark:hover:bg-slate-800/10"
                  >
                    {/* Activity Title (Mobile + Desktop friendly) */}
                    <div className="col-span-11 flex items-center gap-3 min-w-0 md:col-span-5">
                      {/* Icon */}
                      <div className={`flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-xl ${catDef.bgColor}`}>
                        <CategoryIcon name={catDef.icon} size={17} />
                      </div>

                      {/* Info */}
                      <div className="min-w-0">
                        <h4 className="text-xs font-bold text-slate-900 dark:text-white truncate">
                          {tx.note || tx.category}
                        </h4>
                        <span className="text-xxs font-bold text-slate-400 uppercase tracking-wide md:hidden">
                          {tx.category} • {formatDate(tx.date)}
                        </span>
                        <span className="hidden text-xxs font-bold text-slate-400 uppercase tracking-wide md:inline">
                          {tx.category}
                        </span>
                      </div>
                    </div>

                    {/* Date (Desktop only) */}
                    <div className="hidden col-span-2 text-xs font-medium text-slate-500 dark:text-slate-400 md:block">
                      {formatDate(tx.date)}
                    </div>

                    {/* Type (Desktop only) */}
                    <div className="hidden col-span-2 md:block">
                      <span
                        className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xxs font-bold ${
                          isExpense
                            ? 'bg-rose-50 text-rose-600 dark:bg-rose-950/20 dark:text-rose-400'
                            : 'bg-emerald-50 text-emerald-600 dark:bg-emerald-950/20 dark:text-emerald-400'
                        }`}
                      >
                        {isExpense ? <ArrowDownRight size={12} /> : <ArrowUpRight size={12} />}
                        {tx.type}
                      </span>
                    </div>

                    {/* Amount (Mobilized text alignment) */}
                    <div className="col-span-1 text-right md:col-span-2">
                      <span
                        className={`text-xs font-extrabold md:text-sm ${
                          isExpense ? 'text-rose-600 dark:text-rose-400' : 'text-emerald-600 dark:text-emerald-400'
                        }`}
                      >
                        {isExpense ? '-' : '+'}
                        {formatCurrency(tx.amount)}
                      </span>
                    </div>

                    {/* Actions */}
                    <div className="col-span-12 flex justify-end gap-1 md:col-span-1">
                      <button
                        onClick={() => onEditTransaction(tx)}
                        className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-indigo-600 dark:hover:bg-slate-800 transition-colors"
                        title="Edit Log"
                      >
                        <Edit2 size={13} />
                      </button>
                      <button
                        onClick={() => onDeleteTransaction(tx.id)}
                        className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-950/40 dark:hover:text-rose-400 transition-colors"
                        title="Delete Log"
                      >
                        <Trash2 size={13} />
                      </button>
                    </div>
                  </motion.div>
                );
              })}
            </AnimatePresence>
          </div>
        </div>
      )}
    </div>
  );
};

export default Transactions;
