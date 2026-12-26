import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { t as translate } from '../locales/translations';
import { INITIAL_CATEGORIES, INITIAL_CONTACTS } from '../utils/mockData';
import { loadAppData, loadPreferences, saveAppData, savePreferences } from '../utils/storage';
import { smartMatch } from '../utils/transliterate';

const AppContext = createContext(null);

export function AppProvider({ children }) {
  const initialPrefs = useMemo(() => loadPreferences(), []);
  const [lang, setLang] = useState(initialPrefs.lang || 'uz');
  const [theme, setTheme] = useState(initialPrefs.theme || 'light');

  const [categories, setCategories] = useState(INITIAL_CATEGORIES);
  const [contacts, setContacts] = useState(INITIAL_CONTACTS);
  const [isLoaded, setIsLoaded] = useState(false);

  const [activeCategoryId, setActiveCategoryId] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedIds, setSelectedIds] = useState(() => new Set());
  const [toasts, setToasts] = useState([]);

  // Load persisted data from IndexedDB / LocalStorage on mount
  useEffect(() => {
    let mounted = true;
    loadAppData().then((saved) => {
      if (!mounted) return;
      if (saved) {
        setCategories(saved.categories);
        setContacts(saved.contacts);
      } else {
        saveAppData(INITIAL_CATEGORIES, INITIAL_CONTACTS);
      }
      setIsLoaded(true);
    });
    return () => {
      mounted = false;
    };
  }, []);

  // Persist data changes after initial load
  useEffect(() => {
    if (isLoaded) {
      saveAppData(categories, contacts);
    }
  }, [categories, contacts, isLoaded]);

  // Apply theme & save preferences
  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    savePreferences({ lang, theme });
  }, [lang, theme]);

  const tr = useCallback((key, params) => translate(lang, key, params), [lang]);

  const addToast = useCallback((message, type = 'success') => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((item) => item.id !== id));
    }, 3200);
  }, []);

  const removeToast = useCallback((id) => {
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const toggleTheme = useCallback(() => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  }, []);

  // Categories CRUD
  const addCategory = useCallback(
    (data) => {
      const newCat = {
        id: `cat-${Date.now()}`,
        name: data.name.trim(),
        color: data.color || 'indigo',
        icon: data.icon || 'Building2',
      };
      setCategories((prev) => [...prev, newCat]);
      addToast(tr('categorySaved'));
      return newCat;
    },
    [addToast, tr]
  );

  const updateCategory = useCallback(
    (id, data) => {
      setCategories((prev) =>
        prev.map((c) =>
          c.id === id
            ? { ...c, name: data.name.trim(), color: data.color || c.color, icon: data.icon || c.icon }
            : c
        )
      );
      addToast(tr('categorySaved'));
    },
    [addToast, tr]
  );

  const deleteCategory = useCallback(
    (id) => {
      setCategories((prev) => prev.filter((c) => c.id !== id));
      setContacts((prev) =>
        prev.map((emp) => (emp.categoryId === id ? { ...emp, categoryId: '' } : emp))
      );
      if (activeCategoryId === id) {
        setActiveCategoryId('all');
      }
      addToast(tr('categoryDeleted'), 'info');
    },
    [activeCategoryId, addToast, tr]
  );

  // Contacts CRUD
  const addContact = useCallback(
    (data) => {
      const newEmp = {
        id: `emp-${Date.now()}`,
        fullName: data.fullName.trim(),
        position: data.position.trim(),
        categoryId: data.categoryId || '',
        phone: data.phone.trim(),
        note: (data.note || '').trim(),
      };
      setContacts((prev) => [newEmp, ...prev]);
      addToast(tr('contactSaved'));
      return newEmp;
    },
    [addToast, tr]
  );

  const updateContact = useCallback(
    (id, data) => {
      setContacts((prev) =>
        prev.map((emp) =>
          emp.id === id
            ? {
                ...emp,
                fullName: data.fullName.trim(),
                position: data.position.trim(),
                categoryId: data.categoryId || '',
                phone: data.phone.trim(),
                note: (data.note || '').trim(),
              }
            : emp
        )
      );
      addToast(tr('contactSaved'));
    },
    [addToast, tr]
  );

  const deleteContact = useCallback(
    (id) => {
      setContacts((prev) => prev.filter((emp) => emp.id !== id));
      setSelectedIds((prev) => {
        if (!prev.has(id)) return prev;
        const next = new Set(prev);
        next.delete(id);
        return next;
      });
      addToast(tr('contactDeleted'), 'info');
    },
    [addToast, tr]
  );

  // Selection logic
  const toggleSelectContact = useCallback((id) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }, []);

  const selectAllInCategory = useCallback(
    (categoryId) => {
      const targetIds = contacts
        .filter((c) => {
          if (categoryId === 'all') return true;
          if (categoryId === 'uncategorized') return !c.categoryId;
          return c.categoryId === categoryId;
        })
        .map((c) => c.id);

      setSelectedIds((prev) => {
        const next = new Set(prev);
        const allSelected = targetIds.length > 0 && targetIds.every((id) => next.has(id));
        if (allSelected) {
          targetIds.forEach((id) => next.delete(id));
        } else {
          targetIds.forEach((id) => next.add(id));
        }
        return next;
      });
    },
    [contacts]
  );

  const selectContacts = useCallback((ids) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      const allSelected = ids.length > 0 && ids.every((id) => next.has(id));
      if (allSelected) {
        ids.forEach((id) => next.delete(id));
      } else {
        ids.forEach((id) => next.add(id));
      }
      return next;
    });
  }, []);

  const clearSelection = useCallback(() => {
    setSelectedIds(new Set());
  }, []);

  const replaceDatabase = useCallback((newCategories, newContacts) => {
    setCategories(newCategories);
    setContacts(newContacts);
    setSelectedIds(new Set());
    setActiveCategoryId('all');
  }, []);

  // Filtered contacts with smart Latin/Cyrillic transliteration search
  const filteredContacts = useMemo(() => {
    return contacts.filter((emp) => {
      if (activeCategoryId === 'uncategorized' && emp.categoryId) return false;
      if (
        activeCategoryId !== 'all' &&
        activeCategoryId !== 'uncategorized' &&
        emp.categoryId !== activeCategoryId
      ) {
        return false;
      }

      if (!searchQuery.trim()) return true;
      return (
        smartMatch(emp.fullName, searchQuery) ||
        smartMatch(emp.position, searchQuery) ||
        smartMatch(emp.phone, searchQuery) ||
        smartMatch(emp.note, searchQuery)
      );
    });
  }, [contacts, activeCategoryId, searchQuery]);

  const selectedContacts = useMemo(() => {
    return contacts.filter((c) => selectedIds.has(c.id));
  }, [contacts, selectedIds]);

  const value = {
    lang,
    setLang,
    theme,
    toggleTheme,
    categories,
    contacts,
    filteredContacts,
    activeCategoryId,
    setActiveCategoryId,
    searchQuery,
    setSearchQuery,
    selectedIds,
    selectedContacts,
    toasts,
    tr,
    addToast,
    removeToast,
    addCategory,
    updateCategory,
    deleteCategory,
    addContact,
    updateContact,
    deleteContact,
    toggleSelectContact,
    selectAllInCategory,
    selectContacts,
    clearSelection,
    replaceDatabase,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
