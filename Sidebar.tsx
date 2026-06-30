/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { motion } from 'motion/react';
import {
  LayoutDashboard,
  Receipt,
  BarChart3,
  Wallet,
  Plus,
  Sun,
  Moon,
  TrendingUp,
} from 'lucide-react';
import { ActiveTab } from '../types';

interface SidebarProps {
  activeTab: ActiveTab;
  setActiveTab: (tab: ActiveTab) => void;
  onAddTransactionClick: () => void;
  isDarkMode: boolean;
  toggleDarkMode: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  activeTab,
  setActiveTab,
  onAddTransactionClick,
  isDarkMode,
  toggleDarkMode,
}) => {
  const menuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'transactions', label: 'Transactions', icon: Receipt },
    { id: 'analytics', label: 'Analytics', icon: BarChart3 },
    { id: 'budgets', label: 'Budgets', icon: Wallet },
  ];

  return (
    <>
      {/* Desktop Sidebar (hidden on mobile) */}
      <aside className="hidden h-screen w-64 flex-col border-r border-slate-100 bg-white p-5 dark:border-slate-800 dark:bg-slate-900 md:flex">
        {/* Brand Logo */}
        <div className="flex items-center gap-3 px-2 py-4">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-md shadow-indigo-600/15">
            <TrendingUp size={22} />
          </div>
          <div>
            <h1 className="text-lg font-extrabold tracking-tight text-slate-900 dark:text-white">
              SpendWise
            </h1>
            <p className="text-xxs font-semibold text-indigo-500 uppercase tracking-widest">
              Finance Hub
            </p>
          </div>
        </div>

        {/* Add Transaction Button */}
        <div className="mt-6 px-2">
          <button
            onClick={onAddTransactionClick}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-slate-900 py-3 text-sm font-bold text-white transition-all hover:bg-slate-800 shadow-lg shadow-slate-900/10 hover:shadow-indigo-500/10 hover:-translate-y-0.5 active:translate-y-0 dark:bg-indigo-600 dark:hover:bg-indigo-500"
          >
            <Plus size={18} />
            <span>New Transaction</span>
          </button>
        </div>

        {/* Navigation Menu */}
        <nav className="mt-8 flex-1 space-y-1.5 px-2">
          {menuItems.map((item) => {
            const isActive = activeTab === item.id;
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id as ActiveTab)}
                className={`group flex w-full items-center gap-3.5 rounded-xl px-4 py-3 text-sm font-semibold transition-all duration-200 relative ${
                  isActive
                    ? 'text-indigo-600 dark:text-white'
                    : 'text-slate-500 hover:bg-slate-50 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800/40 dark:hover:text-slate-200'
                }`}
              >
                {isActive && (
                  <motion.div
                    layoutId="activeIndicator"
                    className="absolute inset-0 rounded-xl bg-indigo-500/10 dark:bg-indigo-500/15"
                    transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                  />
                )}
                <Icon
                  size={19}
                  className={`transition-colors ${
                    isActive
                      ? 'text-indigo-600 dark:text-indigo-400'
                      : 'text-slate-400 group-hover:text-slate-600 dark:text-slate-500 dark:group-hover:text-slate-300'
                  }`}
                />
                <span className="relative z-10">{item.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Bottom Section */}
        <div className="mt-auto border-t border-slate-100 pt-4 dark:border-slate-800">
          {/* Theme Toggle & User */}
          <div className="flex items-center justify-between px-2 pb-3">
            <div className="flex items-center gap-2.5">
              <div className="h-9 w-9 rounded-full bg-slate-100 flex items-center justify-center font-bold text-slate-700 text-sm border border-slate-200/50 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700/50">
                AC
              </div>
              <div>
                <h4 className="text-xs font-bold text-slate-900 dark:text-white">
                  Alex Carter
                </h4>
                <p className="text-xxs font-medium text-slate-400 dark:text-slate-500">
                  Professional Plan
                </p>
              </div>
            </div>

            <button
              onClick={toggleDarkMode}
              className="rounded-xl p-2.5 text-slate-400 hover:bg-slate-50 hover:text-slate-600 dark:text-slate-500 dark:hover:bg-slate-800 dark:hover:text-slate-300 transition-colors"
              title={isDarkMode ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
            >
              {isDarkMode ? <Sun size={18} /> : <Moon size={18} />}
            </button>
          </div>
        </div>
      </aside>

      {/* Mobile Navigation Bar (fixed bottom, hidden on desktop) */}
      <div className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 border-t border-slate-100 backdrop-blur-md px-4 py-2 flex items-center justify-between shadow-[0_-4px_24px_rgba(0,0,0,0.04)] dark:bg-slate-900/95 dark:border-slate-800">
        {menuItems.slice(0, 2).map((item) => {
          const isActive = activeTab === item.id;
          const Icon = item.icon;
          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id as ActiveTab)}
              className="flex flex-col items-center justify-center flex-1 py-1 relative"
            >
              <Icon
                size={20}
                className={isActive ? 'text-indigo-600 dark:text-indigo-400' : 'text-slate-400 dark:text-slate-500'}
              />
              <span
                className={`text-xxs font-bold mt-1 tracking-tight ${
                  isActive ? 'text-indigo-600 dark:text-indigo-400' : 'text-slate-400 dark:text-slate-500'
                }`}
              >
                {item.label}
              </span>
              {isActive && (
                <motion.div
                  layoutId="mobileActiveIndicatorLeft"
                  className="absolute -top-2 w-8 h-1 rounded-full bg-indigo-500"
                />
              )}
            </button>
          );
        })}

        {/* Floating Action Button */}
        <div className="relative -top-5 flex flex-col items-center justify-center">
          <motion.button
            whileTap={{ scale: 0.9 }}
            onClick={onAddTransactionClick}
            className="flex h-12 w-12 items-center justify-center rounded-full bg-slate-900 text-white shadow-lg shadow-slate-900/20 dark:bg-indigo-600 dark:shadow-indigo-600/20"
          >
            <Plus size={24} />
          </motion.button>
        </div>

        {menuItems.slice(2).map((item) => {
          const isActive = activeTab === item.id;
          const Icon = item.icon;
          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id as ActiveTab)}
              className="flex flex-col items-center justify-center flex-1 py-1 relative"
            >
              <Icon
                size={20}
                className={isActive ? 'text-indigo-600 dark:text-indigo-400' : 'text-slate-400 dark:text-slate-500'}
              />
              <span
                className={`text-xxs font-bold mt-1 tracking-tight ${
                  isActive ? 'text-indigo-600 dark:text-indigo-400' : 'text-slate-400 dark:text-slate-500'
                }`}
              >
                {item.label}
              </span>
              {isActive && (
                <motion.div
                  layoutId="mobileActiveIndicatorRight"
                  className="absolute -top-2 w-8 h-1 rounded-full bg-indigo-500"
                />
              )}
            </button>
          );
        })}
      </div>
    </>
  );
};

export default Sidebar;
