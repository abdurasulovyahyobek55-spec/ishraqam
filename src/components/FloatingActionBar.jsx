import React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { MessageSquare, Send, X } from 'lucide-react';
import { useApp } from '../context/AppContext';

export function FloatingActionBar({ onOpenBulkSms }) {
  const { selectedContacts, clearSelection, tr } = useApp();
  const count = selectedContacts.length;

  return (
    <AnimatePresence>
      {count > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 80, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 80, scale: 0.96 }}
          transition={{ type: 'spring', stiffness: 400, damping: 30 }}
          className="fixed bottom-4 inset-x-0 z-50 px-4 pb-safe pointer-events-none flex justify-center"
        >
          <div className="pointer-events-auto w-full max-w-2xl rounded-3xl bg-slate-900/95 dark:bg-indigo-950/95 text-white backdrop-blur-xl border border-slate-700/80 dark:border-indigo-500/40 shadow-2xl px-4 py-3 sm:px-5 sm:py-3.5 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-indigo-500/25 border border-indigo-400/30 flex items-center justify-center text-indigo-300 font-bold text-sm">
                {count}
              </div>
              <div>
                <p className="text-sm font-bold leading-tight">
                  {tr('selectedCount', { count })}
                </p>
                <p className="text-[11px] text-slate-300 hidden sm:block">
                  {selectedContacts
                    .slice(0, 3)
                    .map((c) => c.fullName.split(' ')[0])
                    .join(', ')}
                  {count > 3 ? ` +${count - 3}` : ''}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 ml-auto">
              <button
                type="button"
                onClick={clearSelection}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-2xl bg-white/10 hover:bg-white/20 text-xs font-semibold text-slate-200 transition-colors"
              >
                <X className="w-3.5 h-3.5" />
                <span>{tr('clearSelection')}</span>
              </button>

              <button
                type="button"
                onClick={onOpenBulkSms}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-indigo-500 hover:bg-indigo-400 text-white text-xs sm:text-sm font-bold shadow-lg shadow-indigo-500/30 transition-all active:scale-95"
              >
                <Send className="w-4 h-4" />
                <span>{tr('sendBulkSms')}</span>
              </button>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
