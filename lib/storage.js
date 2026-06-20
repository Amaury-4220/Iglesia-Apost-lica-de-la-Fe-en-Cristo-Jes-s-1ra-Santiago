// lib/storage.js
// ------------------------------------------------------------------
// Capa de almacenamiento 100% local (nada se envía a un servidor):
//
//  - localStorage  -> sesión, preferencias, marcadores (datos pequeños)
//  - IndexedDB     -> notas, sermones, planes de estudio (datos grandes)
//  - exportAllData -> descarga un respaldo .json con TODO lo guardado
// ------------------------------------------------------------------

const DB_NAME = 'DaniCarterDB';
const DB_VERSION = 1;
const STORES = ['notas', 'sermones', 'planesEstudio'];

const PREFS_KEY = 'dc_preferencias';
const BOOKMARKS_KEY = 'dc_marcadores';

/* ============================ localStorage ============================ */

export function getPreferences() {
  if (typeof window === 'undefined') return {};
  try {
    return JSON.parse(localStorage.getItem(PREFS_KEY)) || {};
  } catch {
    return {};
  }
}

export function setPreferences(prefs) {
  localStorage.setItem(PREFS_KEY, JSON.stringify(prefs));
}

export function getBookmarks() {
  if (typeof window === 'undefined') return [];
  try {
    return JSON.parse(localStorage.getItem(BOOKMARKS_KEY)) || [];
  } catch {
    return [];
  }
}

export function addBookmark(bookmark) {
  const list = getBookmarks();
  list.unshift({ ...bookmark, id: crypto.randomUUID(), createdAt: Date.now() });
  localStorage.setItem(BOOKMARKS_KEY, JSON.stringify(list));
}

export function removeBookmark(id) {
  const list = getBookmarks().filter((b) => b.id !== id);
  localStorage.setItem(BOOKMARKS_KEY, JSON.stringify(list));
}

/* ============================== IndexedDB ============================== */

function openDB() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);

    request.onupgradeneeded = () => {
      const db = request.result;
      STORES.forEach((storeName) => {
        if (!db.objectStoreNames.contains(storeName)) {
          db.createObjectStore(storeName, { keyPath: 'id' });
        }
      });
    };

    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

/**
 * Guarda (o actualiza) un registro en el store indicado.
 * El registro debe tener (o se le asigna automáticamente) un campo "id".
 */
export async function saveItem(storeName, item) {
  const db = await openDB();
  const record = { ...item, id: item.id || crypto.randomUUID(), updatedAt: Date.now() };

  return new Promise((resolve, reject) => {
    const tx = db.transaction(storeName, 'readwrite');
    tx.objectStore(storeName).put(record);
    tx.oncomplete = () => resolve(record);
    tx.onerror = () => reject(tx.error);
  });
}

/** Devuelve todos los registros de un store, más recientes primero. */
export async function getAllItems(storeName) {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(storeName, 'readonly');
    const request = tx.objectStore(storeName).getAll();
    request.onsuccess = () => {
      const items = request.result.sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0));
      resolve(items);
    };
    request.onerror = () => reject(request.error);
  });
}

/** Elimina un registro por id. */
export async function deleteItem(storeName, id) {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(storeName, 'readwrite');
    tx.objectStore(storeName).delete(id);
    tx.oncomplete = () => resolve(true);
    tx.onerror = () => reject(tx.error);
  });
}

/* ========================= Respaldo / exportación ======================= */

/**
 * Reúne TODO lo guardado (localStorage + IndexedDB) y lo descarga
 * como un único archivo .json, para que el usuario tenga su copia
 * de seguridad fuera de la app.
 */
export async function exportAllData() {
  const backup = {
    exportedAt: new Date().toISOString(),
    preferencias: getPreferences(),
    marcadores: getBookmarks(),
    notas: await getAllItems('notas'),
    sermones: await getAllItems('sermones'),
    planesEstudio: await getAllItems('planesEstudio'),
  };

  const blob = new Blob([JSON.stringify(backup, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);

  const a = document.createElement('a');
  a.href = url;
  a.download = `dani-carter-respaldo-${new Date().toISOString().slice(0, 10)}.json`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

/**
 * Restaura datos a partir de un archivo .json previamente exportado
 * con exportAllData(). Útil si el usuario cambia de dispositivo.
 */
export async function importAllData(jsonFile) {
  const text = await jsonFile.text();
  const data = JSON.parse(text);

  if (data.preferencias) setPreferences(data.preferencias);
  if (data.marcadores) localStorage.setItem(BOOKMARKS_KEY, JSON.stringify(data.marcadores));

  for (const storeName of STORES) {
    const items = data[storeName] || [];
    for (const item of items) {
      await saveItem(storeName, item);
    }
  }

  return true;
}
