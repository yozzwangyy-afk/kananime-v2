# Kananime

Website streaming anime subtitle Indonesia dengan tampilan bergaya iOS: gelap, minimalis, dock kaca melayang, animasi halus, responsif.
Logo dan maskot memakai aset asli Kananime (tidak diubah).

## Sumber data (satu sumber)

Seluruh fitur memakai **satu sumber yang sama: Otakudesu lewat Sankavollerei API**
(`https://www.sankavollerei.web.id/anime`). Tidak ada penggabungan provider, jadi ID anime,
episode, dan server selalu konsisten.

Browser tidak memanggil sumber langsung. Semua request lewat `/api/anime/*`:

- **Vercel**: fungsi serverless `api/anime/[...path].js` (allowlist endpoint, retry, cache edge).
- **Lokal**: proxy Vite (`vite.config.js`) ke alamat yang sama.

Alamat sumber bisa diganti lewat environment variable `ANIME_API_BASE` (lihat `.env.example`).

## Fitur

Beranda (hero, genre, lanjutkan nonton, sedang tayang, jadwal hari ini, selesai) · Sedang Tayang · Selesai ·
Jadwal mingguan · Katalog (genre + A–Z) · Pencarian · Detail anime & daftar episode ·
Pemutar video dengan pilihan kualitas/server, episode sebelumnya/berikutnya · Riwayat tontonan (localStorage).

## Menjalankan di komputer

Butuh Node.js 18+.

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # hasil di folder dist
npm run preview
```

## Deploy ke Vercel

1. Unggah folder ini ke repo GitHub, lalu **Add New → Project** di Vercel dan pilih repo tersebut.
2. Framework otomatis terdeteksi **Vite** (Build: `npm run build`, Output: `dist`). Tidak perlu env var.
3. Klik **Deploy**. Atau lewat CLI: `npm i -g vercel && vercel --prod`.

## Struktur

```
api/anime/[...path].js   proxy serverless ke sumber data
src/lib/api.js           satu-satunya lapisan data (cache + normalisasi)
src/pages/               Home, Listing, Schedule, Catalog, Search, Detail, Watch, History
src/components/          Layout (dock), Hero, kartu, state maskot
public/                  logo & maskot asli (mascot/)
```

## Catatan

- Nama aplikasi ada di `src/config.js`, `index.html`, dan `public/manifest.json`.
- Pemutar memakai iframe dari server streaming sumber; bila satu server gagal, pilih server lain di bawah pemutar.
