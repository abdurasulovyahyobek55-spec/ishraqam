import React from 'react';
import { motion } from 'framer-motion';
import { Check, Copy, Edit3, MessageSquare, Phone, StickyNote, Trash2 } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { CATEGORY_COLORS } from '../utils/mockData';
import { toE164 } from '../utils/phone';

function getInitials(name) {
  const parts = String(name || '')
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (parts.length === 0) return '?';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[1][0]).toUpperCase();
}

export function ContactCard({ contact, category, onEdit, onDelete, onOpenSingleSms }) {
  const { selectedIds, toggleSelectContact, addToast, tr } = useApp();
  const isSelected = selectedIds.has(contact.id);

  const colorObj =
    CATEGORY_COLORS.find((c) => c.id === category?.color) || CATEGORY_COLORS[0];

  const cleanPhone = toE164(contact.phone);

  const handleCopyPhone = async (e) => {
    e.stopPropagation();
    try {
      await navigator.clipboard.writeText(contact.phone);
      addToast(`${tr('copied')} (${contact.phone})`);
    } catch {
      addToast(contact.phone, 'info');
    }
  };

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 12, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, scale: 0.96 }}
      transition={{ duration: 0.2 }}
      className={`group relative rounded-3xl p-4 sm:p-5 transition-all border ${
        isSelected
          ? 'bg-indigo-50/90 dark:bg-indigo-950/40 border-indigo-500 ring-2 ring-indigo-500/25 shadow-md'
          : 'glass-card'
      }`}
    >
      {/* Top Row: Checkbox + Avatar + Name + Edit/Delete */}
      <div className="flex items-start gap-3">
        <button
          type="button"
          onClick={() => toggleSelectContact(contact.id)}
          aria-label="Select contact"
          className={`mt-1 w-5 h-5 rounded-lg border-2 flex items-center justify-center shrink-0 transition-all ${
            isSelected
              ? 'bg-indigo-600 border-indigo-600 text-white scale-105'
              : 'border-slate-300 dark:border-slate-600 hover:border-indigo-500 bg-white dark:bg-slate-800'
          }`}
        >
          {isSelected && <Check className="w-3.5 h-3.5 stroke-[3]" />}
        </button>

        <div
          className={`w-11 h-11 rounded-2xl flex items-center justify-center text-sm font-bold shrink-0 ${colorObj.bg} ${colorObj.text}`}
        >
          {getInitials(contact.fullName)}
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2">
            <h3 className="text-base font-bold text-slate-900 dark:text-white leading-snug break-words">
              {contact.fullName}
            </h3>
            <div className="flex items-center gap-1 shrink-0 opacity-80 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity">
              <button
                type="button"
                onClick={() => onEdit(contact)}
                title={tr('edit')}
                className="p-1.5 rounded-lg text-slate-400 hover:text-indigo-600 hover:bg-indigo-500/10 transition-colors"
              >
                <Edit3 className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => onDelete(contact)}
                title={tr('delete')}
                className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-500/10 transition-colors"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>

          <p className="text-xs sm:text-sm font-medium text-slate-600 dark:text-slate-300 mt-0.5 line-clamp-2">
            {contact.position}
          </p>

          <div className="mt-2 flex flex-wrap items-center gap-2">
            <span
              className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${colorObj.bg} ${colorObj.text}`}
            >
              <span className={`w-1.5 h-1.5 rounded-full ${colorObj.dot}`} />
              {category ? category.name : tr('uncategorized')}
            </span>
          </div>
        </div>
      </div>

      {/* Note / Reception Days */}
      {contact.note && (
        <div className="mt-3 flex items-start gap-2 px-3 py-2 rounded-2xl bg-slate-100/80 dark:bg-slate-800/60 text-xs text-slate-600 dark:text-slate-300">
          <StickyNote className="w-3.5 h-3.5 text-slate-400 shrink-0 mt-0.5" />
          <span className="leading-relaxed">{contact.note}</span>
        </div>
      )}

      {/* Phone & Quick Actions */}
      <div className="mt-4 pt-3 border-t border-slate-200/70 dark:border-slate-800/80 flex flex-wrap items-center justify-between gap-2">
        <button
          type="button"
          onClick={handleCopyPhone}
          className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200/70 dark:hover:bg-slate-700 text-xs font-mono font-semibold text-slate-800 dark:text-slate-200 transition-colors"
          title={tr('copy')}
        >
          <span>{contact.phone}</span>
          <Copy className="w-3.5 h-3.5 text-slate-400" />
        </button>

        <div className="flex items-center gap-2">
          <a
            href={`tel:${cleanPhone}`}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold shadow-sm shadow-emerald-600/20 transition-all active:scale-95"
          >
            <Phone className="w-3.5 h-3.5" />
            <span>{tr('call')}</span>
          </a>
          <button
            type="button"
            onClick={() => onOpenSingleSms(contact)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold shadow-sm shadow-indigo-600/20 transition-all active:scale-95"
          >
            <MessageSquare className="w-3.5 h-3.5" />
            <span>{tr('sms')}</span>
          </button>
        </div>
      </div>
    </motion.div>
  );
}
