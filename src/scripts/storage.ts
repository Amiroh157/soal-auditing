export const PREFIX = 'berkas-audit:';
let available = true;
export function load<T>(key: string, fallback: T): T {
  try { const raw = localStorage.getItem(PREFIX + key); return raw ? JSON.parse(raw) : fallback; }
  catch { return fallback; }
}
export function save(key: string, value: unknown) {
  try { localStorage.setItem(PREFIX + key, JSON.stringify(value)); available = true; return true; }
  catch { available = false; return false; }
}
export function storageAvailable() { return available; }
export function clearOwnData() {
  try {
    Object.keys(localStorage).filter(key => key.startsWith(PREFIX)).forEach(key => localStorage.removeItem(key));
    return true;
  } catch { return false; }
}
