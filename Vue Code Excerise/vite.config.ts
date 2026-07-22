import { fileURLToPath, URL } from 'node:url'
import { dirname, resolve } from 'node:path'
import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

// This config file lives inside "Vue Code Excerise", but `npm start` runs from
// the top level. So we point Vite's `root` at this folder explicitly.
const root = dirname(fileURLToPath(import.meta.url))

// https://vite.dev/config/
export default defineConfig({
  root,
  plugins: [vue()],

  // Keep Vite's cache up in the top-level node_modules so this folder stays
  // clean (only source code lives here).
  cacheDir: resolve(root, '../node_modules/.vite'),

  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },

  server: {
    port: 5173,
    open: true, // pop open the browser automatically when the class starts
    proxy: {
      // Forward every /api request to the Node server on port 3001. This is the
      // reason the app can just call fetch('/api/people') with no CORS headaches.
      '/api': 'http://localhost:3001',
    },
  },
})
