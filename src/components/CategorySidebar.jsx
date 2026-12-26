import React from 'react';
import { motion } from 'framer-motion';
import { CheckSquare, Edit3, FolderPlus, Layers, Square, Trash2 } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { CATEGORY_COLORS } from '../utils/mockData';
import { CategoryIcon } from './IconResolver';

export function CategorySidebar({ onAddCategory, onEditCategory, onDeleteCategory }) {
  const {
    categories,
    contacts,
    activeCategoryId,
    setActiveCategoryId,
    selectedIds,
    selectAllInCategory,
    tr,
  } = useApp();

  const getColorObj = (colorId) =>
    CATEGORY_COLORS.find((c) => c.id === colorId) || CATEGORY_COLORS[0];

  const getCategoryStats = (catId) => {
    const list = contacts.filter((c) => {
      if (catId === 'all') return true;
      if (catId === 'uncategorized') return !c.categoryId;
      return c.categoryId === catId;
    });
    const allSelected = list.length > 0 && list.every((c) => selectedIds.has(c.id));
    return { count: list.length, allSelected };
  };

  const uncategorizedStats = getCategoryStats('uncategorized');
  const allStats = getCategoryStats('all');

  return (
    <aside className="w-full lg:w-80 shrink-0">
      <div className="glass-panel rounded-3xl p-4 lg:sticky lg:top-24">
        <div className="flex items-center justify-between mb-3 px-1">
          <h2 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            {tr('categories')}
          </h2>
          <button
            onClick={onAddCategory}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-indigo-950/60 transition-colors"
          >
            <FolderPlus className="w-3.5 h-3.5" />
            <span>{tr('addCategory')}</span>
          </button>
        </div>

        {/* All Categories Card */}
        <div className="flex lg:flex-col gap-2 overflow-x-auto lg:overflow-x-visible pb-2 lg:pb-0">
          <div
            onClick={() => setActiveCategoryId('all')}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => e.key === 'Enter' && setActiveCategoryId('all')}
            className={`group shrink-0 min-w-[210px] lg:min-w-0 flex items-center justify-between gap-2 p-3 rounded-2xl cursor-pointer transition-all border ${
              activeCategoryId === 'all'
                ? 'bg-indigo-600 text-white border-indigo-600 shadow-md shadow-indigo-600/20'
                : 'bg-slate-50/80 dark:bg-slate-800/50 border-slate-200/60 dark:border-slate-700/50 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-800 dark:text-slate-200'
            }`}
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <div
                className={`p-2 rounded-xl ${
                  activeCategoryId === 'all'
                    ? 'bg-white/20 text-white'
                    : 'bg-indigo-500/15 text-indigo-600 dark:text-indigo-400'
                }`}
              >
                <Layers className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <p className="text-sm font-semibold truncate">{tr('allCategories')}</p>
                <p
                  className={`text-[11px] ${
                    activeCategoryId === 'all'
                      ? 'text-indigo-100'
                      : 'text-slate-500 dark:text-slate-400'
                  }`}
                >
                  {allStats.count} {tr('totalEmployees').toLowerCase()}
                </p>
              </div>
            </div>

            {allStats.count > 0 && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  selectAllInCategory('all');
                }}
                title={allStats.allSelected ? tr('deselectAllInCategory') : tr('selectAllInCategory')}
                className={`p-1.5 rounded-lg transition-colors ${
                  activeCategoryId === 'all'
                    ? 'hover:bg-white/20 text-white'
                    : 'hover:bg-indigo-500/15 text-slate-500 dark:text-slate-400 hover:text-indigo-600'
                }`}
              >
                {allStats.allSelected ? (
                  <CheckSquare className="w-4 h-4" />
                ) : (
                  <Square className="w-4 h-4" />
                )}
              </button>
            )}
          </div>

          {/* Individual Category Cards */}
          {categories.map((cat) => {
            const color = getColorObj(cat.color);
            const stats = getCategoryStats(cat.id);
            const isActive = activeCategoryId === cat.id;

            return (
              <motion.div
                layout
                key={cat.id}
                onClick={() => setActiveCategoryId(cat.id)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => e.key === 'Enter' && setActiveCategoryId(cat.id)}
                className={`group shrink-0 min-w-[235px] lg:min-w-0 flex items-center justify-between gap-2 p-3 rounded-2xl cursor-pointer transition-all border ${
                  isActive
                    ? 'bg-indigo-600 text-white border-indigo-600 shadow-md shadow-indigo-600/20'
                    : 'bg-white/70 dark:bg-slate-800/40 border-slate-200/70 dark:border-slate-700/50 hover:bg-slate-100/90 dark:hover:bg-slate-800/80 text-slate-800 dark:text-slate-200'
                }`}
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <div
                    className={`p-2 rounded-xl shrink-0 ${
                      isActive ? 'bg-white/20 text-white' : `${color.bg} ${color.text}`
                    }`}
                  >
                    <CategoryIcon name={cat.icon} className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <p className="text-sm font-semibold truncate">{cat.name}</p>
                    </div>
                    <span
                      className={`inline-block text-[11px] font-medium ${
                        isActive ? 'text-indigo-100' : 'text-slate-500 dark:text-slate-400'
                      }`}
                    >
                      {stats.count}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-0.5 shrink-0">
                  {stats.count > 0 && (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        selectAllInCategory(cat.id);
                      }}
                      title={
                        stats.allSelected ? tr('deselectAllInCategory') : tr('selectAllInCategory')
                      }
                      className={`p-1.5 rounded-lg transition-colors ${
                        isActive
                          ? 'hover:bg-white/20 text-white'
                          : stats.allSelected
                          ? 'text-indigo-600 dark:text-indigo-400 bg-indigo-500/10'
                          : 'text-slate-400 hover:text-indigo-600 hover:bg-indigo-500/10'
                      }`}
                    >
                      {stats.allSelected ? (
                        <CheckSquare className="w-4 h-4" />
                      ) : (
                        <Square className="w-4 h-4" />
                      )}
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onEditCategory(cat);
                    }}
                    title={tr('edit')}
                    className={`p-1.5 rounded-lg opacity-70 lg:opacity-0 lg:group-hover:opacity-100 transition-all ${
                      isActive
                        ? 'hover:bg-white/20 text-white'
                        : 'text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-200/60 dark:hover:bg-slate-700'
                    }`}
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                  </button>

                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onDeleteCategory(cat, stats.count);
                    }}
                    title={tr('delete')}
                    className={`p-1.5 rounded-lg opacity-70 lg:opacity-0 lg:group-hover:opacity-100 transition-all ${
                      isActive
                        ? 'hover:bg-white/20 text-white'
                        : 'text-slate-400 hover:text-rose-600 hover:bg-rose-500/10'
                    }`}
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </motion.div>
            );
          })}

          {/* Uncategorized if any */}
          {uncategorizedStats.count > 0 && (
            <div
              onClick={() => setActiveCategoryId('uncategorized')}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => e.key === 'Enter' && setActiveCategoryId('uncategorized')}
              className={`shrink-0 min-w-[200px] lg:min-w-0 flex items-center justify-between gap-2 p-3 rounded-2xl cursor-pointer transition-all border ${
                activeCategoryId === 'uncategorized'
                  ? 'bg-indigo-600 text-white border-indigo-600'
                  : 'bg-slate-50/80 dark:bg-slate-800/40 border-slate-200/70 dark:border-slate-700/50 text-slate-700 dark:text-slate-300'
              }`}
            >
              <span className="text-sm font-medium">{tr('uncategorized')}</span>
              <span className="text-xs font-semibold opacity-80">{uncategorizedStats.count}</span>
            </div>
          )}
        </div>
      </div>
    </aside>
  );
}
