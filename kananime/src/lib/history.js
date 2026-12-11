const KEY = 'kananime:history';
const MAX = 60;

export function readHistory() {
  try {
    const v = JSON.parse(localStorage.getItem(KEY) || '[]');
    return Array.isArray(v) ? v : [];
  } catch {
    return [];
  }
}

export function saveHistory(entry) {
  if (!entry?.animeId || !entry?.episodeId) return;
  try {
    const rest = readHistory().filter((h) => h.animeId !== entry.animeId);
    localStorage.setItem(KEY, JSON.stringify([{ ...entry, ts: Date.now() }, ...rest].slice(0, MAX)));
  } catch { /* storage penuh / diblokir */ }
}

export function clearHistory() {
  try { localStorage.removeItem(KEY); } catch { /* abaikan */ }
}
