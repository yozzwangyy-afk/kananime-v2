import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

// Saat `npm run dev`, request ke /api/anime/* diteruskan ke sumber API yang sama
// dengan fungsi serverless di api/anime/[...path].js (satu sumber, tanpa CORS).
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  const base = new URL(env.ANIME_API_BASE || 'https://www.sankavollerei.web.id/anime');
  const basePath = base.pathname.replace(/\/+$/, '');
  return {
    plugins: [react()],
    server: {
      host: '0.0.0.0',
      port: 3000,
      allowedHosts: true,
      proxy: {
        '/api/anime': {
          target: base.origin,
          changeOrigin: true,
          rewrite: (p) => p.replace(/^\/api\/anime/, basePath),
        },
      },
    },
    preview: {
      host: '0.0.0.0',
      port: 3000,
      allowedHosts: true,
    },
    build: {
      target: 'es2020',
      rollupOptions: {
        output: {
          manualChunks: (id) =>
            id.includes('node_modules') && /react|scheduler/.test(id) ? 'vendor' : undefined,
        },
      },
    },
  };
});
