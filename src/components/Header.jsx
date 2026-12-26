import React from 'react';
import { Database, Landmark, Moon, Plus, Search, Sun, WifiOff, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { LANGUAGES } from '../locales/translations';

export function Header({ onOpenAddContact, onOpenDataModal }) {
  const { lang, setLang, theme, toggleTheme, searchQuery, setSearchQuery, tr } = useApp();

  return (
    <header className="sticky top-0 z-40 glass-panel border-x-0 border-t-0">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3">
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          {/* Brand */}
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-indigo-900 via-indigo-700 to-blue-600 flex items-center justify-center text-white shadow-md shadow-indigo-900/20 shrink-0">
                <Landmark className="w-6 h-6" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h1 className="text-lg sm:text-xl font-extrabold tracking-tight text-slate-900 dark:text-white">
                    {tr('appTitle')}
                  </h1>
                  <span className="hidden sm:inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border border-emerald-500/20">
                    <WifiOff className="w-3 h-3" />
                    {tr('offlineReady')}
                  </span>
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400">{tr('appSubtitle')}</p>
              </div>
            </div>

            {/* Mobile quick actions */}
            <div className="flex md:hidden items-center gap-1.5">
              <button
                onClick={toggleTheme}
                className="p-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200"
                title={theme === 'dark' ? tr('lightMode') : tr('darkMode')}
              >
                {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
              </button>
              <button
                onClick={onOpenDataModal}
                className="p-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200"
                title={tr('dataManagement')}
              >
                <Database className="w-4 h-4" />
              </button>
              <button
                onClick={onOpenAddContact}
                className="p-2.5 rounded-xl bg-indigo-600 text-white shadow-sm shadow-indigo-600/30"
                title={tr('addContact')}
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Search Bar */}
          <div className="flex-1 max-w-xl">
            <div className="relative group">
              <Search className="w-4 h-4 text-slate-400 group-focus-within:text-indigo-500 transition-colors absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={tr('searchPlaceholder')}
                className="w-full pl-10 pr-9 py-2.5 rounded-2xl bg-slate-100/90 dark:bg-slate-800/80 border border-slate-200/80 dark:border-slate-700/70 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/40 focus:border-indigo-500 transition-all"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>

          {/* Desktop Controls */}
          <div className="flex items-center justify-between md:justify-end gap-2">
            {/* Language Switcher */}
            <div className="inline-flex items-center p-1 rounded-xl bg-slate-100 dark:bg-slate-800/90 border border-slate-200/70 dark:border-slate-700/60">
              {LANGUAGES.map((l) => {
                const active = lang === l.code;
                return (
                  <button
                    key={l.code}
                    onClick={() => setLang(l.code)}
                    className={`px-2.5 py-1.5 rounded-lg text-xs font-bold transition-all ${
                      active
                        ? 'bg-white dark:bg-indigo-600 text-indigo-700 dark:text-white shadow-sm'
                        : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                    }`}
                  >
                    {l.short}
                  </button>
                );
              })}
            </div>

            <div className="hidden md:flex items-center gap-2">
              <button
                onClick={toggleTheme}
                className="p-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200/80 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 transition-colors"
                title={theme === 'dark' ? tr('lightMode') : tr('darkMode')}
              >
                {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
              </button>

              <button
                onClick={onOpenDataModal}
                className="inline-flex items-center gap-2 px-3.5 py-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200/80 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-semibold transition-colors"
              >
                <Database className="w-4 h-4 text-indigo-500" />
                <span className="hidden lg:inline">{tr('dataManagement')}</span>
              </button>

              <button
                onClick={onOpenAddContact}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold shadow-md shadow-indigo-600/25 transition-all active:scale-95"
              >
                <Plus className="w-4 h-4" />
                <span>{tr('addContact')}</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
