/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Calendar, DollarSign, FileText } from 'lucide-react';
import { Transaction, CATEGORIES, TransactionType } from '../types';
import CategoryIcon from './CategoryIcon';

interface TransactionModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (transaction: Omit<Transaction, 'id'> & { id?: string }) => void;
  editingTransaction?: Transaction | null;
}

export const TransactionModal: React.FC<TransactionModalProps> = ({
  isOpen,
  onClose,
  onSave,
  editingTransaction,
}) => {
  const [type, setType] = useState<TransactionType>('expense');
  const [amount, setAmount] = useState<string>('');
  const [category, setCategory] = useState<string>('');
  const [date, setDate] = useState<string>('');
  const [note, setNote] = useState<string>('');
  const [error, setError] = useState<string>('');

  // Sync state if editing a transaction
  useEffect(() => {
    if (editingTransaction) {
      setType(editingTransaction.type);
      setAmount(editingTransaction.amount.toString());
      setCategory(editingTransaction.category);
      setDate(editingTransaction.date);
      setNote(editingTransaction.note || '');
      setError('');
    } else {
      // Set default values for new transactions
      setType('expense');
      setAmount('');
      setCategory('');
      setDate(new Date('2026-06-30').toISOString().split('T')[0]); // Use system date
      setNote('');
      setError('');
    }
  }, [editingTransaction, isOpen]);

  // Handle transaction type change
  const handleTypeChange = (newType: TransactionType) => {
    setType(newType);
    setCategory(''); // Reset category because expense/income categories differ
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const parsedAmount = parseFloat(amount);
    if (isNaN(parsedAmount) || parsedAmount <= 0) {
      setError('Please enter a valid amount greater than 0.');
      return;
    }

    if (!category) {
      setError('Please select a category.');
      return;
    }

    if (!date) {
      setError('Please select a valid date.');
      return;
    }

    onSave({
      id: editingTransaction?.id,
      type,
      amount: parsedAmount,
      category,
      date,
      note: note.trim() || undefined,
    });

    onClose();
  };

  // Filter categories by type (income or expense)
  const filteredCategories = CATEGORIES.filter((cat) => cat.type === type);

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm"
          />

          {/* Modal Content */}
          <div className="fixed inset-x-0 bottom-0 z-50 flex items-center justify-center p-0 sm:inset-0 sm:p-4">
            <motion.div
              initial={{ y: '100%', opacity: 0.5 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: '100%', opacity: 0.5 }}
              transition={{ type: 'spring', damping: 25, stiffness: 220 }}
              className="relative w-full max-w-lg overflow-hidden rounded-t-3xl bg-white p-6 shadow-2xl dark:bg-slate-900 dark:border dark:border-slate-800 sm:rounded-2xl"
            >
              {/* Header */}
              <div className="flex items-center justify-between border-b border-slate-100 pb-4 dark:border-slate-800">
                <h3 className="text-xl font-bold text-slate-900 dark:text-white">
                  {editingTransaction ? 'Edit Transaction' : 'Add Transaction'}
                </h3>
                <button
                  onClick={onClose}
                  className="rounded-full p-1.5 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-slate-800 dark:hover:text-slate-300"
                >
                  <X size={20} />
                </button>
              </div>

              {/* Form */}
              <form onSubmit={handleSubmit} className="mt-5 space-y-5">
                {/* Error Display */}
                {error && (
                  <motion.div
                    initial={{ opacity: 0, y: -5 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="rounded-xl border border-red-100 bg-red-50 p-3 text-sm font-medium text-red-600 dark:bg-red-950/20 dark:border-red-900/30 dark:text-red-400"
                  >
                    {error}
                  </motion.div>
                )}

                {/* Type Toggle */}
                <div>
                  <label className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                    Transaction Type
                  </label>
                  <div className="mt-2 grid grid-cols-2 gap-2 rounded-xl bg-slate-100 p-1 dark:bg-slate-800">
                    <button
                      type="button"
                      onClick={() => handleTypeChange('expense')}
                      className={`flex items-center justify-center rounded-lg py-2.5 text-sm font-semibold transition-all ${
                        type === 'expense'
                          ? 'bg-white text-rose-600 shadow-sm dark:bg-slate-700 dark:text-rose-400'
                          : 'text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200'
                      }`}
                    >
                      Expense
                    </button>
                    <button
                      type="button"
                      onClick={() => handleTypeChange('income')}
                      className={`flex items-center justify-center rounded-lg py-2.5 text-sm font-semibold transition-all ${
                        type === 'income'
                          ? 'bg-white text-emerald-600 shadow-sm dark:bg-slate-700 dark:text-emerald-400'
                          : 'text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200'
                      }`}
                    >
                      Income
                    </button>
                  </div>
                </div>

                {/* Amount input */}
                <div>
                  <label className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                    Amount ($)
                  </label>
                  <div className="relative mt-2 rounded-xl shadow-sm">
                    <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
                      <DollarSign className="text-slate-400" size={18} />
                    </div>
                    <input
                      type="number"
                      step="0.01"
                      min="0.01"
                      placeholder="0.00"
                      value={amount}
                      onChange={(e) => setAmount(e.target.value)}
                      className="block w-full rounded-xl border border-slate-200 bg-white py-3 pl-9 pr-4 text-lg font-semibold text-slate-900 placeholder-slate-400 outline-none transition-all focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 dark:border-slate-700 dark:bg-slate-950 dark:text-white dark:focus:border-indigo-500 dark:focus:ring-indigo-950/40"
                      required
                      autoFocus={!editingTransaction}
                    />
                  </div>
                </div>

                {/* Category Selection Chips */}
                <div>
                  <label className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                    Category
                  </label>
                  <div className="mt-2.5 grid grid-cols-3 gap-2 sm:grid-cols-4">
                    {filteredCategories.map((cat) => {
                      const isSelected = category === cat.name;
                      return (
                        <motion.button
                          key={cat.id}
                          type="button"
                          whileTap={{ scale: 0.95 }}
                          onClick={() => {
                            setCategory(cat.name);
                            setError('');
                          }}
                          className={`flex flex-col items-center justify-center rounded-xl border p-3 text-center transition-all ${
                            isSelected
                              ? `${cat.bgColor} ring-2 ring-indigo-500/10 border-transparent font-medium`
                              : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-300 dark:hover:bg-slate-800/50'
                          }`}
                        >
                          <CategoryIcon name={cat.icon} className="mb-1.5" size={18} />
                          <span className="text-xs font-medium truncate w-full">{cat.name}</span>
                        </motion.button>
                      );
                    })}
                  </div>
                </div>

                {/* Date Selection */}
                <div>
                  <label className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                    Date
                  </label>
                  <div className="relative mt-2">
                    <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
                      <Calendar className="text-slate-400" size={18} />
                    </div>
                    <input
                      type="date"
                      value={date}
                      onChange={(e) => setDate(e.target.value)}
                      className="block w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-9 pr-4 text-sm font-medium text-slate-800 outline-none transition-all focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 dark:border-slate-700 dark:bg-slate-950 dark:text-white dark:focus:border-indigo-500"
                      required
                    />
                  </div>
                </div>

                {/* Notes Input */}
                <div>
                  <label className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                    Note <span className="text-slate-300 dark:text-slate-600">(Optional)</span>
                  </label>
                  <div className="relative mt-2">
                    <div className="pointer-events-none absolute left-0 top-3 flex items-center pl-3">
                      <FileText className="text-slate-400" size={18} />
                    </div>
                    <textarea
                      placeholder="Add descriptions or keywords..."
                      value={note}
                      onChange={(e) => setNote(e.target.value)}
                      rows={2}
                      className="block w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-9 pr-4 text-sm text-slate-800 placeholder-slate-400 outline-none transition-all focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 dark:border-slate-700 dark:bg-slate-950 dark:text-white dark:focus:border-indigo-500"
                    />
                  </div>
                </div>

                {/* Actions */}
                <div className="flex gap-3 pt-2">
                  <button
                    type="button"
                    onClick={onClose}
                    className="flex-1 rounded-xl border border-slate-200 bg-white py-3 text-sm font-semibold text-slate-600 transition-all hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-300 dark:hover:bg-slate-900"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="flex-1 rounded-xl bg-slate-900 py-3 text-sm font-semibold text-white transition-all hover:bg-slate-800 shadow-md shadow-slate-900/10 dark:bg-indigo-600 dark:hover:bg-indigo-500"
                  >
                    {editingTransaction ? 'Update' : 'Save Transaction'}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        </>
      )}
    </AnimatePresence>
  );
};

export default TransactionModal;
