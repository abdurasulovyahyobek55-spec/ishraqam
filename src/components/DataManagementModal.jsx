import React, { useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Database, Download, FileCode2, FileJson, FileSpreadsheet, Upload, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import {
  exportToCsv,
  exportToJson,
  exportToSql,
  parseCsvBackup,
  parseJsonBackup,
  parseSqlBackup,
} from '../utils/exportImport';
import { ConfirmModal } from './ConfirmModal';

export function DataManagementModal({ isOpen, onClose }) {
  const { categories, contacts, replaceDatabase, addToast, tr } = useApp();
  const fileInputRef = useRef(null);
  const [pendingRestore, setPendingRestore] = useState(null);

  const handleExport = (type) => {
    if (type === 'json') exportToJson(categories, contacts);
    else if (type === 'csv') exportToCsv(categories, contacts);
    else if (type === 'sql') exportToSql(categories, contacts);
    addToast(tr('exportSuccess'));
  };

  const handleFileChange = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    try {
      const text = await file.text();
      const lower = file.name.toLowerCase();
      let parsed;

      if (lower.endsWith('.sql')) {
        parsed = parseSqlBackup(text);
      } else if (lower.endsWith('.json')) {
        parsed = parseJsonBackup(text);
      } else if (lower.endsWith('.csv')) {
        parsed = parseCsvBackup(text, categories);
      } else {
        throw new Error('Unsupported file format (.sql, .json, .csv)');
      }

      setPendingRestore(parsed);
    } catch (err) {
      addToast(tr('importError', { error: err.message }), 'error');
    }
  };

  const confirmRestore = () => {
    if (!pendingRestore) return;
    replaceDatabase(pendingRestore.categories, pendingRestore.contacts);
    addToast(
      tr('importSuccess', {
        categories: pendingRestore.categories.length,
        contacts: pendingRestore.contacts.length,
      })
    );
    setPendingRestore(null);
    onClose();
  };

  return (
    <>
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
              className="relative w-full max-w-lg glass-panel rounded-3xl overflow-hidden z-10"
            >
              <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200/70 dark:border-slate-800">
                <div className="flex items-center gap-3">
                  <div className="p-2.5 rounded-2xl bg-indigo-500/15 text-indigo-600 dark:text-indigo-400">
                    <Database className="w-5 h-5" />
                  </div>
                  <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                    {tr('dataManagement')}
                  </h3>
                </div>
                <button
                  onClick={onClose}
                  className="p-2 rounded-xl text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="p-6 space-y-6">
                {/* Export Section */}
                <div>
                  <h4 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                    <Download className="w-4 h-4 text-indigo-500" />
                    <span>{tr('exportTitle')}</span>
                  </h4>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 mb-3">
                    {tr('exportSubtitle')}
                  </p>

                  <div className="grid grid-cols-1 gap-2.5">
                    <button
                      type="button"
                      onClick={() => handleExport('sql')}
                      className="flex items-center justify-between p-3.5 rounded-2xl bg-indigo-50/80 dark:bg-indigo-950/40 hover:bg-indigo-100 dark:hover:bg-indigo-950/70 border border-indigo-200 dark:border-indigo-800/70 transition-all text-left group"
                    >
                      <div className="flex items-center gap-3">
                        <FileCode2 className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
                        <div>
                          <p className="text-sm font-bold text-slate-900 dark:text-white">
                            {tr('exportSql')}
                          </p>
                          <p className="text-[11px] text-slate-500 dark:text-slate-400">
                            CREATE TABLE + INSERT INTO (SQLite / PostgreSQL / MySQL)
                          </p>
                        </div>
                      </div>
                      <Download className="w-4 h-4 text-indigo-500 group-hover:translate-y-0.5 transition-transform" />
                    </button>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      <button
                        type="button"
                        onClick={() => handleExport('json')}
                        className="flex items-center gap-2.5 p-3 rounded-2xl bg-slate-50 dark:bg-slate-800/60 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-800 dark:text-slate-200 transition-colors"
                      >
                        <FileJson className="w-4 h-4 text-amber-500 shrink-0" />
                        <span className="truncate">{tr('exportJson')}</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => handleExport('csv')}
                        className="flex items-center gap-2.5 p-3 rounded-2xl bg-slate-50 dark:bg-slate-800/60 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-800 dark:text-slate-200 transition-colors"
                      >
                        <FileSpreadsheet className="w-4 h-4 text-emerald-500 shrink-0" />
                        <span className="truncate">{tr('exportCsv')}</span>
                      </button>
                    </div>
                  </div>
                </div>

                {/* Import Section */}
                <div className="pt-4 border-t border-slate-200/70 dark:border-slate-800">
                  <h4 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                    <Upload className="w-4 h-4 text-emerald-500" />
                    <span>{tr('importTitle')}</span>
                  </h4>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 mb-3">
                    {tr('importSubtitle')}
                  </p>

                  <input
                    ref={fileInputRef}
                    type="file"
                    accept=".sql,.json,.csv"
                    onChange={handleFileChange}
                    className="hidden"
                  />

                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="w-full py-4 px-4 rounded-2xl border-2 border-dashed border-slate-300 dark:border-slate-700 hover:border-indigo-500 dark:hover:border-indigo-400 bg-slate-50/70 dark:bg-slate-800/40 hover:bg-indigo-50/40 dark:hover:bg-indigo-950/30 flex flex-col items-center justify-center gap-2 transition-all"
                  >
                    <Upload className="w-6 h-6 text-indigo-500" />
                    <span className="text-sm font-semibold text-slate-700 dark:text-slate-200">
                      {tr('importJsonCsvSql')}
                    </span>
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <ConfirmModal
        isOpen={Boolean(pendingRestore)}
        title={tr('restoreConfirmTitle')}
        description={tr('restoreConfirmDesc')}
        variant="warning"
        onConfirm={confirmRestore}
        onCancel={() => setPendingRestore(null)}
      />
    </>
  );
}
