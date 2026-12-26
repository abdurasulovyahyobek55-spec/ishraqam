import React, { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Copy, MessageSquare, Send, Sparkles, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { translations } from '../locales/translations';
import { buildSmsUri, getSmsMetrics, toE164 } from '../utils/phone';

export function BulkSmsModal({ isOpen, initialRecipients, onClose }) {
  const { lang, tr, addToast, toggleSelectContact } = useApp();
  const [recipients, setRecipients] = useState([]);
  const [message, setMessage] = useState('');

  useEffect(() => {
    if (isOpen) {
      setRecipients(initialRecipients || []);
    }
  }, [isOpen, initialRecipients]);

  const templates = useMemo(() => {
    return translations[lang]?.templates || translations.uz.templates;
  }, [lang]);

  const metrics = useMemo(() => getSmsMetrics(message), [message]);

  const smsUri = useMemo(() => {
    return buildSmsUri(
      recipients.map((r) => r.phone),
      message
    );
  }, [recipients, message]);

  const handleRemoveRecipient = (id) => {
    setRecipients((prev) => prev.filter((r) => r.id !== id));
    if (recipients.length > 1) {
      toggleSelectContact(id);
    }
  };

  const handleCopyNumbers = async () => {
    const nums = recipients.map((r) => toE164(r.phone)).filter(Boolean).join(', ');
    if (!nums) return;
    try {
      await navigator.clipboard.writeText(nums);
      addToast(tr('numbersCopied'));
    } catch {
      addToast(nums, 'info');
    }
  };

  const isSingle = recipients.length === 1;

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[80] flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm"
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94, y: 16 }}
            transition={{ type: 'spring', stiffness: 360, damping: 28 }}
            className="relative w-full max-w-2xl max-h-[90vh] flex flex-col glass-panel rounded-3xl overflow-hidden z-10"
          >
            {/* Header */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200/70 dark:border-slate-800">
              <div className="flex items-center gap-3">
                <div className="p-2.5 rounded-2xl bg-indigo-500/15 text-indigo-600 dark:text-indigo-400">
                  <MessageSquare className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                    {isSingle ? tr('smsSingleTitle') : tr('smsModalTitle')}
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {tr('recipients')}: {recipients.length}
                  </p>
                </div>
              </div>
              <button
                onClick={onClose}
                className="p-2 rounded-xl text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Body */}
            <div className="p-6 overflow-y-auto space-y-5">
              {/* Recipients Chips */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2">
                  {tr('recipients')} ({recipients.length})
                </label>
                {recipients.length === 0 ? (
                  <p className="text-sm text-rose-500 font-medium">{tr('noRecipients')}</p>
                ) : (
                  <div className="flex flex-wrap gap-2 max-h-36 overflow-y-auto p-3 rounded-2xl bg-slate-100/80 dark:bg-slate-800/60 border border-slate-200/70 dark:border-slate-700/60">
                    {recipients.map((emp) => (
                      <span
                        key={emp.id}
                        className="inline-flex items-center gap-1.5 pl-3 pr-2 py-1 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-800 dark:text-slate-200 shadow-sm"
                      >
                        <span className="font-semibold">{emp.fullName}</span>
                        <span className="text-slate-400 font-mono text-[11px]">{emp.phone}</span>
                        <button
                          type="button"
                          onClick={() => handleRemoveRecipient(emp.id)}
                          className="p-0.5 rounded-md text-slate-400 hover:text-rose-500 hover:bg-rose-500/10 transition-colors"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </span>
                    ))}
                  </div>
                )}
              </div>

              {/* Quick Templates */}
              <div>
                <label className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2">
                  <Sparkles className="w-3.5 h-3.5 text-indigo-500" />
                  <span>{tr('quickTemplates')}</span>
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {templates.map((tpl, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => setMessage(tpl)}
                      className="text-left p-2.5 rounded-2xl bg-slate-50 dark:bg-slate-800/60 hover:bg-indigo-50 dark:hover:bg-indigo-950/50 border border-slate-200/70 dark:border-slate-700/60 hover:border-indigo-400 text-xs text-slate-700 dark:text-slate-300 line-clamp-2 transition-all"
                    >
                      {tpl}
                    </button>
                  ))}
                </div>
              </div>

              {/* Message Textarea */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    {tr('smsMessage')}
                  </label>
                  <span className="text-xs font-medium text-indigo-600 dark:text-indigo-400">
                    {tr('charCount', metrics)}
                  </span>
                </div>
                <textarea
                  rows={4}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder={tr('smsPlaceholder')}
                  className="w-full p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/40 focus:border-indigo-500 resize-none"
                />
              </div>
            </div>

            {/* Footer Actions */}
            <div className="px-6 py-4 border-t border-slate-200/70 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3 bg-slate-50/60 dark:bg-slate-900/50">
              <button
                type="button"
                onClick={handleCopyNumbers}
                disabled={recipients.length === 0}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-700 text-xs sm:text-sm font-semibold text-slate-700 dark:text-slate-200 disabled:opacity-50 transition-colors"
              >
                <Copy className="w-4 h-4 text-indigo-500" />
                <span>{tr('copyNumbers')}</span>
              </button>

              <div className="flex items-center gap-2 ml-auto">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2.5 rounded-2xl text-xs sm:text-sm font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-200/60 dark:hover:bg-slate-800 transition-colors"
                >
                  {tr('cancel')}
                </button>
                <a
                  href={recipients.length > 0 ? smsUri : undefined}
                  onClick={(e) => {
                    if (recipients.length === 0) e.preventDefault();
                  }}
                  className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-2xl text-xs sm:text-sm font-bold text-white shadow-md transition-all active:scale-95 ${
                    recipients.length === 0
                      ? 'bg-slate-400 cursor-not-allowed'
                      : 'bg-indigo-600 hover:bg-indigo-700 shadow-indigo-600/25'
                  }`}
                >
                  <Send className="w-4 h-4" />
                  <span>{tr('openSmsApp')}</span>
                </a>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
