// Satu-satunya lapisan data: semua halaman memakai sumber yang sama (Otakudesu).
const cache = new Map();
const inflight = new Map();

export class ApiError extends Error {
  constructor(message, status) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

const MIN = 60 * 1000;

function request(endpoint, ttl, signal) {
  const hit = cache.get(endpoint);
  if (hit && hit.exp > Date.now()) return Promise.resolve(hit.data);

  let p = inflight.get(endpoint);
  if (!p) {
    p = fetch(`/api/anime/${endpoint}`, { headers: { Accept: 'application/json' } })
      .then(async (r) => {
        let json = null;
        try { json = await r.json(); } catch { /* bukan JSON */ }
        if (!r.ok) throw new ApiError(json?.message || `Server error (${r.status})`, r.status);
        if (!json || json.status === 'error' || json.ok === false || json.data == null) {
          throw new ApiError(json?.message || 'Data tidak ditemukan', 404);
        }
        cache.set(endpoint, { data: json, exp: Date.now() + ttl });
        return json;
      })
      .finally(() => inflight.delete(endpoint));
    inflight.set(endpoint, p);
  }
  if (!signal) return p;
  return new Promise((resolve, reject) => {
    if (signal.aborted) return reject(new DOMException('Aborted', 'AbortError'));
    signal.addEventListener('abort', () => reject(new DOMException('Aborted', 'AbortError')), { once: true });
    p.then(resolve, reject);
  });
}

const enc = encodeURIComponent;

export const api = {
  home: (s) => request('home', 5 * MIN, s),
  schedule: (s) => request('schedule', 30 * MIN, s),
  ongoing: (page = 1, s) => request(`ongoing-anime?page=${page}`, 5 * MIN, s),
  completed: (page = 1, s) => request(`complete-anime?page=${page}`, 10 * MIN, s),
  genres: (s) => request('genre', 60 * MIN, s),
  genre: (id, page = 1, s) => request(`genre/${enc(id)}?page=${page}`, 10 * MIN, s),
  search: (q, s) => request(`search/${enc(q)}`, 2 * MIN, s),
  detail: (id, s) => request(`anime/${enc(id)}`, 10 * MIN, s),
  episode: (id, s) => request(`episode/${enc(id)}`, 2 * MIN, s),
  server: (id, s) => request(`server/${enc(id)}`, 1 * MIN, s),
  unlimited: (s) => request('unlimited', 60 * MIN, s),
};

// ───────── Normalisasi bentuk data ─────────
export const idOf = (a = {}) =>
  a.animeId || a.slug || String(a.href || '').split('/').filter(Boolean).pop() || '';

export function toCard(a = {}) {
  return {
    id: idOf(a),
    title: a.title || a.name || 'Tanpa judul',
    poster: a.poster || a.poster_url || a.image || '',
    episodes: a.episodes ?? a.eps ?? a.episodeCount ?? null,
    score: a.score || '',
    status: a.status || '',
    day: a.releaseDay || a.releasedOn || a.latestReleaseDate || a.lastReleaseDate || '',
  };
}

export const listOf = (res) => {
  const d = res?.data;
  const arr = d?.animeList || d?.list || (Array.isArray(d) ? d : []);
  return Array.isArray(arr) ? arr.map(toCard).filter((c) => c.id) : [];
};

export function pageInfo(res, page, count) {
  const p = res?.pagination || res?.data?.pagination || {};
  return {
    current: p.currentPage ?? page,
    total: p.totalPages ?? null,
    hasPrev: p.hasPrevPage ?? page > 1,
    hasNext: p.hasNextPage ?? (p.totalPages ? page < p.totalPages : count > 0),
  };
}
