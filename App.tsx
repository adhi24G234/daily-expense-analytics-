/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { CheckCircle2, Trash2, Edit, AlertCircle, Plus, Sparkles, TrendingUp } from 'lucide-react';

import { ActiveTab, Transaction, CategoryBudget } from './types';
import { DEFAULT_TRANSACTIONS, DEFAULT_BUDGETS, generateId } from './utils';
import Sidebar from './components/Sidebar';
import Dashboard from './components/Dashboard';
import Transactions from './components/Transactions';
import Analytics from './components/Analytics';
import BudgetLimits from './components/BudgetLimits';
import TransactionModal from './components/TransactionModal';

interface ToastMessage {
  id: string;
  type: 'success' | 'danger' | 'info';
  text: string;
}

export default function App() {
  // 1. Core States
  const [activeTab, setActiveTab] = useState<ActiveTab>('dashboard');
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [budgets, setBudgets] = useState<CategoryBudget[]>([]);
  const [isDarkMode, setIsDarkMode] = useState<boolean>(false);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  // 2. Modal States
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTransaction, setEditingTransaction] = useState<Transaction | null>(null);

  // 3. Load Persistent State (Client-Side only)
  useEffect(() => {
    // Read transactions
    const savedTx = localStorage.getItem('spendwise_transactions');
    if (savedTx) {
      try {
        setTransactions(JSON.parse(savedTx));
      } catch (e) {
        setTransactions(DEFAULT_TRANSACTIONS);
      }
    } else {
      setTransactions(DEFAULT_TRANSACTIONS);
    }

    // Read budgets
    const savedBudgets = localStorage.getItem('spendwise_budgets');
    if (savedBudgets) {
      try {
        setBudgets(JSON.parse(savedBudgets));
      } catch (e) {
        setBudgets(DEFAULT_BUDGETS);
      }
    } else {
      setBudgets(DEFAULT_BUDGETS);
    }

    // Read dark mode
    const savedDarkMode = localStorage.getItem('spendwise_dark_mode');
    if (savedDarkMode === 'true') {
      setIsDarkMode(true);
      document.documentElement.classList.add('dark');
    } else {
      setIsDarkMode(false);
      document.documentElement.classList.remove('dark');
    }
  }, []);

  // 4. Save States on Change
  const saveTransactionsToStorage = (newTx: Transaction[]) => {
    setTransactions(newTx);
    localStorage.setItem('spendwise_transactions', JSON.stringify(newTx));
  };

  const saveBudgetsToStorage = (newBudgets: CategoryBudget[]) => {
    setBudgets(newBudgets);
    localStorage.setItem('spendwise_budgets', JSON.stringify(newBudgets));
  };

  // 5. Toast Helper
  const showToast = (text: string, type: 'success' | 'danger' | 'info' = 'success') => {
    const newToast: ToastMessage = {
      id: Math.random().toString(),
      type,
      text,
    };
    setToasts((prev) => [...prev, newToast]);

    // Clear toast automatically
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== newToast.id));
    }, 3000);
  };

  // 6. Action Handlers
  const handleAddTransactionClick = () => {
    setEditingTransaction(null);
    setIsModalOpen(true);
  };

  const handleEditTransaction = (tx: Transaction) => {
    setEditingTransaction(tx);
    setIsModalOpen(true);
  };

  const handleSaveTransaction = (payload: Omit<Transaction, 'id'> & { id?: string }) => {
    if (payload.id) {
      // Edit mode
      const updated = transactions.map((t) =>
        t.id === payload.id ? { ...t, ...payload, id: t.id } : t
      );
      saveTransactionsToStorage(updated);
      showToast('Transaction updated successfully!', 'success');
    } else {
      // Create mode
      const newTx: Transaction = {
        ...payload,
        id: generateId(),
      };
      saveTransactionsToStorage([newTx, ...transactions]);
      showToast('New transaction added!', 'success');
    }
  };

  const handleDeleteTransaction = (id: string) => {
    const updated = transactions.filter((t) => t.id !== id);
    saveTransactionsToStorage(updated);
    showToast('Transaction deleted successfully.', 'danger');
  };

  const handleSaveBudget = (category: string, limit: number) => {
    const exists = budgets.some((b) => b.category === category);
    let updated: CategoryBudget[];

    if (exists) {
      updated = budgets.map((b) => (b.category === category ? { ...b, limit } : b));
    } else {
      updated = [...budgets, { category, limit }];
    }

    saveBudgetsToStorage(updated);
    showToast(`Budget for ${category} updated!`, 'success');
  };

  const toggleDarkMode = () => {
    const nextVal = !isDarkMode;
    setIsDarkMode(nextVal);
    localStorage.setItem('spendwise_dark_mode', String(nextVal));

    if (nextVal) {
      document.documentElement.classList.add('dark');
      showToast('Dark mode enabled.', 'info');
    } else {
      document.documentElement.classList.remove('dark');
      showToast('Light mode enabled.', 'info');
    }
  };

  // 7. Render Subviews
  const renderTabContent = () => {
    switch (activeTab) {
      case 'dashboard':
        return (
          <Dashboard
            transactions={transactions}
            onAddTransactionClick={handleAddTransactionClick}
            onEditTransaction={handleEditTransaction}
            onDeleteTransaction={handleDeleteTransaction}
          />
        );
      case 'transactions':
        return (
          <Transactions
            transactions={transactions}
            onAddTransactionClick={handleAddTransactionClick}
            onEditTransaction={handleEditTransaction}
            onDeleteTransaction={handleDeleteTransaction}
          />
        );
      case 'analytics':
        return <Analytics transactions={transactions} />;
      case 'budgets':
        return (
          <BudgetLimits
            budgets={budgets}
            transactions={transactions}
            onSaveBudget={handleSaveBudget}
          />
        );
      default:
        return null;
    }
  };

  return (
    <div className="flex min-h-screen bg-slate-50/50 text-slate-800 transition-colors duration-200 dark:bg-slate-950 dark:text-slate-100">
      {/* Sidebar navigation */}
      <Sidebar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        onAddTransactionClick={handleAddTransactionClick}
        isDarkMode={isDarkMode}
        toggleDarkMode={toggleDarkMode}
      />

      {/* Main Content Pane */}
      <main className="flex-1 overflow-y-auto px-4 py-6 md:px-8 md:py-8">
        <div className="mx-auto max-w-5xl">
          {/* Top Quick Actions (Mobile layout header) */}
          <header className="flex items-center justify-between border-b border-slate-100 pb-4 mb-6 md:hidden dark:border-slate-800">
            <div className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-600 text-white shadow">
                <TrendingUp size={16} />
              </div>
              <h1 className="text-sm font-black tracking-tight text-slate-900 dark:text-white">
                SpendWise
              </h1>
            </div>

            {/* Simple mini mobile dark toggler */}
            <button
              onClick={toggleDarkMode}
              className="rounded-lg bg-white p-2 border border-slate-100 text-slate-400 dark:border-slate-800 dark:bg-slate-900"
            >
              <Sparkles size={14} className="text-amber-500" />
            </button>
          </header>

          {/* Staggered load animation on subviews */}
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
            >
              {renderTabContent()}
            </motion.div>
          </AnimatePresence>
        </div>
      </main>

      {/* Slide-in Transaction Modal Form */}
      <TransactionModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSave={handleSaveTransaction}
        editingTransaction={editingTransaction}
      />

      {/* Global Animated Floating Toast Alerts Drawer */}
      <div className="fixed bottom-20 right-4 z-50 flex flex-col gap-2 md:bottom-6 md:right-6">
        <AnimatePresence>
          {toasts.map((toast) => (
            <motion.div
              key={toast.id}
              initial={{ opacity: 0, y: 15, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9, transition: { duration: 0.15 } }}
              className={`flex items-center gap-3 rounded-xl border px-4 py-3 text-xs font-bold shadow-lg backdrop-blur-md ${
                toast.type === 'success'
                  ? 'bg-emerald-50 border-emerald-100 text-emerald-800 dark:bg-emerald-950/90 dark:border-emerald-900/30 dark:text-emerald-300'
                  : toast.type === 'danger'
                  ? 'bg-rose-50 border-rose-100 text-rose-800 dark:bg-rose-950/90 dark:border-rose-900/30 dark:text-rose-300'
                  : 'bg-indigo-50 border-indigo-100 text-indigo-800 dark:bg-slate-900/90 dark:border-slate-800 dark:text-indigo-300'
              }`}
            >
              {toast.type === 'success' && <CheckCircle2 size={16} className="text-emerald-500" />}
              {toast.type === 'danger' && <Trash2 size={16} className="text-rose-500" />}
              {toast.type === 'info' && <AlertCircle size={16} className="text-indigo-500" />}
              <span>{toast.text}</span>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </div>
  );
}
