import React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { CheckSquare, Plus, Square, UserSearch } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { ContactCard } from './ContactCard';

export function ContactGrid({ onAddContact, onEditContact, onDeleteContact, onOpenSingleSms }) {
  const {
    categories,
    filteredContacts,
    activeCategoryId,
    selectedIds,
    selectContacts,
    tr,
  } = useApp();

  const categoryMap = new Map(categories.map((c) => [c.id, c]));
  const activeCat = categories.find((c) => c.id === activeCategoryId);
  const title =
    activeCategoryId === 'all'
      ? tr('allCategories')
      : activeCategoryId === 'uncategorized'
      ? tr('uncategorized')
      : activeCat?.name || tr('allCategories');

  const visibleIds = filteredContacts.map((c) => c.id);
  const allVisibleSelected =
    visibleIds.length > 0 && visibleIds.every((id) => selectedIds.has(id));

  return (
    <section className="flex-1 min-w-0">
      {/* Section Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <div>
          <h2 className="text-xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            {title}
          </h2>
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            {tr('filteredEmployees')}: {filteredContacts.length}
          </p>
        </div>

        {filteredContacts.length > 0 && (
          <button
            type="button"
            onClick={() => selectContacts(visibleIds)}
            className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-2xl text-xs font-semibold border transition-all ${
              allVisibleSelected
                ? 'bg-indigo-600 text-white border-indigo-600 shadow-sm'
                : 'glass-card text-slate-700 dark:text-slate-200 hover:border-indigo-400'
            }`}
          >
            {allVisibleSelected ? (
              <CheckSquare className="w-4 h-4" />
            ) : (
              <Square className="w-4 h-4" />
            )}
            <span>
              {allVisibleSelected ? tr('deselectAllInCategory') : tr('selectVisible')}
            </span>
          </button>
        )}
      </div>

      {/* Contacts Grid or Empty State */}
      {filteredContacts.length === 0 ? (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass-panel rounded-3xl p-10 text-center flex flex-col items-center justify-center"
        >
          <div className="w-16 h-16 rounded-3xl bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 flex items-center justify-center mb-4">
            <UserSearch className="w-8 h-8" />
          </div>
          <h3 className="text-lg font-bold text-slate-900 dark:text-white">
            {tr('noContactsFound')}
          </h3>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1 max-w-sm">
            {tr('noContactsHint')}
          </p>
          <button
            onClick={onAddContact}
            className="mt-5 inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold shadow-md shadow-indigo-600/20 transition-all"
          >
            <Plus className="w-4 h-4" />
            <span>{tr('addContact')}</span>
          </button>
        </motion.div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pb-28">
          <AnimatePresence mode="popLayout">
            {filteredContacts.map((emp) => (
              <ContactCard
                key={emp.id}
                contact={emp}
                category={categoryMap.get(emp.categoryId)}
                onEdit={onEditContact}
                onDelete={onDeleteContact}
                onOpenSingleSms={onOpenSingleSms}
              />
            ))}
          </AnimatePresence>
        </div>
      )}
    </section>
  );
}
