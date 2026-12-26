const DB_NAME = 'hokimiyat_kontaktlar_db';
const DB_VERSION = 1;
const STORE_NAME = 'app_state';
const LS_DATA_KEY = 'hokimiyat_kontaktlar_data_v1';
const LS_PREFS_KEY = 'hokimiyat_kontaktlar_prefs_v1';

function openDatabase() {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB is not supported'));
      return;
    }
    const request = indexedDB.open(DB_NAME, DB_VERSION);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME);
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

export async function loadAppData() {
  try {
    const db = await openDatabase();
    const data = await new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const store = tx.objectStore(STORE_NAME);
      const req = store.get('main');
      req.onsuccess = () => resolve(req.result || null);
      req.onerror = () => reject(req.error);
    });
    if (data && Array.isArray(data.categories) && Array.isArray(data.contacts)) {
      return data;
    }
  } catch {
    // Fallback to localStorage
  }

  try {
    const raw = localStorage.getItem(LS_DATA_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && Array.isArray(parsed.categories) && Array.isArray(parsed.contacts)) {
        return parsed;
      }
    }
  } catch {
    // Ignore parse errors
  }

  return null;
}

export async function saveAppData(categories, contacts) {
  const payload = { categories, contacts, updatedAt: Date.now() };
  try {
    localStorage.setItem(LS_DATA_KEY, JSON.stringify(payload));
  } catch {
    // Ignore quota errors
  }

  try {
    const db = await openDatabase();
    await new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      const store = tx.objectStore(STORE_NAME);
      const req = store.put(payload, 'main');
      req.onsuccess = () => resolve();
      req.onerror = () => reject(req.error);
    });
  } catch {
    // LocalStorage backup already saved
  }
}

export function loadPreferences() {
  try {
    const raw = localStorage.getItem(LS_PREFS_KEY);
    return raw ? JSON.parse(raw) : { lang: 'uz', theme: 'light' };
  } catch {
    return { lang: 'uz', theme: 'light' };
  }
}

export function savePreferences(prefs) {
  try {
    localStorage.setItem(LS_PREFS_KEY, JSON.stringify(prefs));
  } catch {
    // Ignore
  }
}
