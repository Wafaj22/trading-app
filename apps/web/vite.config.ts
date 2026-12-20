/// <reference types="vitest/config" />
import { fileURLToPath, URL } from 'node:url';
import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

export default defineConfig({
  // One .env at the repo root; only VITE_* reaches the bundle.
  envDir: fileURLToPath(new URL('../../', import.meta.url)),
  plugins: [react(), tailwindcss()],
  // Same-origin /api and /ws in dev, forwarded to the API (pnpm dev:api).
  server: {
    proxy: {
      '/api': 'http://localhost:8080',
      '/ws': { target: 'ws://localhost:8080', ws: true },
    },
  },
  resolve: { alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) } },
  test: {
    globals: true,
    environment: 'jsdom',
    passWithNoTests: true,
  },
});
