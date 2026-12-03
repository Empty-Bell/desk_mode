// IndexedDB 저장소 (기기 안에만 저장). IndexedDB를 쓸 수 없으면 메모리에만 보관.

const DB_NAME = 'phrase-lab';
const DB_VER = 1;
let db = null;
let memory = { cards: new Map(), meta: new Map(), logs: [] };

function req(r) {
  return new Promise((res, rej) => { r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); });
}

export async function openDB() {
  if (!('indexedDB' in globalThis)) return false;
  try {
    const r = indexedDB.open(DB_NAME, DB_VER);
    r.onupgradeneeded = () => {
      const d = r.result;
      if (!d.objectStoreNames.contains('cards')) d.createObjectStore('cards', { keyPath: 'id' });
      if (!d.objectStoreNames.contains('meta')) d.createObjectStore('meta', { keyPath: 'key' });
      if (!d.objectStoreNames.contains('logs')) d.createObjectStore('logs', { keyPath: 'id', autoIncrement: true });
    };
    db = await req(r);
    if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});
    return true;
  } catch (e) {
    console.warn('IndexedDB unavailable', e);
    db = null;
    return false;
  }
}

const tx = (store, mode = 'readonly') => db.transaction(store, mode).objectStore(store);

export async function getAll(store) {
  if (!db) return store === 'cards' ? [...memory.cards.values()] : store === 'logs' ? memory.logs : [...memory.meta.values()];
  return req(tx(store).getAll());
}

export async function put(store, value) {
  if (!db) {
    if (store === 'cards') memory.cards.set(value.id, value);
    else if (store === 'meta') memory.meta.set(value.key, value);
    else memory.logs.push(value);
    return;
  }
  return req(tx(store, 'readwrite').put(value));
}

export async function putMany(store, values) {
  if (!db) { for (const v of values) await put(store, v); return; }
  await new Promise((res, rej) => {
    const t = db.transaction(store, 'readwrite');
    const s = t.objectStore(store);
    for (const v of values) s.put(v);
    t.oncomplete = res;
    t.onerror = () => rej(t.error);
  });
}

export async function del(store, key) {
  if (!db) { if (store === 'cards') memory.cards.delete(key); else memory.meta.delete(key); return; }
  return req(tx(store, 'readwrite').delete(key));
}

export async function clearAll() {
  if (!db) { memory = { cards: new Map(), meta: new Map(), logs: [] }; return; }
  for (const s of ['cards', 'meta', 'logs']) await req(tx(s, 'readwrite').clear());
}

export async function getMeta(key, fallback) {
  if (!db) return memory.meta.has(key) ? memory.meta.get(key).value : fallback;
  const r = await req(tx('meta').get(key));
  return r ? r.value : fallback;
}

export const setMeta = (key, value) => put('meta', { key, value });

export const isPersistent = () => !!db;
