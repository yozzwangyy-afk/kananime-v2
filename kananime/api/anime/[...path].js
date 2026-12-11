// Proxy tunggal ke sumber data anime (Otakudesu via Sankavollerei).
// Browser hanya bicara ke /api/anime/*, sehingga tidak ada CORS / konflik sumber.
const BASE = (process.env.ANIME_API_BASE || 'https://www.sankavollerei.web.id/anime').replace(/\/+$/, '');

const ALLOWED = new Set([
  'home', 'schedule', 'ongoing-anime', 'complete-anime', 'genre',
  'search', 'anime', 'episode', 'server', 'unlimited',
]);

const TTL = { server: 60, episode: 120, search: 120, home: 300, 'ongoing-anime': 300, 'complete-anime': 600 };

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function fetchUpstream(url) {
  let last;
  for (let i = 0; i < 2; i++) {
    try {
      const r = await fetch(url, {
        headers: { Accept: 'application/json', 'User-Agent': 'Mozilla/5.0 Kananime' },
        signal: AbortSignal.timeout(15000),
      });
      if (r.status === 429 || r.status >= 500) { last = r; await sleep(800); continue; }
      return r;
    } catch (e) {
      last = e;
      await sleep(500);
    }
  }
  if (last instanceof Response) return last;
  throw last;
}

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    res.status(405).json({ status: 'error', message: 'Method not allowed' });
    return;
  }
  const segs = [].concat(req.query.path || []).map(String);
  if (!segs.length || segs.length > 3 || !ALLOWED.has(segs[0]) || segs.some((s) => !s || s.length > 200 || s.includes('..'))) {
    res.status(400).json({ status: 'error', message: 'Endpoint tidak valid' });
    return;
  }
  const url = new URL(`${BASE}/${segs.map(encodeURIComponent).join('/')}`);
  for (const [k, v] of Object.entries(req.query)) {
    if (k === 'path') continue;
    url.searchParams.set(k, String(Array.isArray(v) ? v[0] : v));
  }
  try {
    const up = await fetchUpstream(url);
    const text = await up.text();
    let json;
    try { json = JSON.parse(text); } catch { json = null; }
    if (!up.ok || !json) {
      res.setHeader('Cache-Control', 'no-store');
      res.status(up.status && up.status >= 400 ? up.status : 502).json({ status: 'error', message: `Sumber data merespons ${up.status}` });
      return;
    }
    const ttl = TTL[segs[0]] ?? 1800;
    res.setHeader('Cache-Control', `public, s-maxage=${ttl}, stale-while-revalidate=${ttl * 2}`);
    res.status(200).json(json);
  } catch {
    res.setHeader('Cache-Control', 'no-store');
    res.status(502).json({ status: 'error', message: 'Gagal terhubung ke sumber data' });
  }
}
