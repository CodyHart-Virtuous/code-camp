import { fileURLToPath, URL } from 'node:url'
import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

// https://vite.dev/config/
export default defineConfig({
  plugins: [vue()],

  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },

  server: {
    port: 5173,
    open: true, // pop open the browser automatically when the class starts
    proxy: {
      // Forward every /api request to the Node server on port 3002 (not 3001,
      // so this can run alongside the Vue Code Excerise server without a port
      // clash). This is why the app can just call fetch('/api/...') with no
      // CORS headaches.
      '/api': 'http://localhost:3002',
    },
  },
})
