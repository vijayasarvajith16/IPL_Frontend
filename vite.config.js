import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      // Route all /api/* HTTP calls → FastAPI on port 8000
      '/api': {
        target: 'http://127.0.0.1:8000',
        changeOrigin: true,
      },
      // Route all /ws/* WebSocket connections → FastAPI on port 8000
      '/ws': {
        target: 'ws://127.0.0.1:8000',
        ws: true,
        changeOrigin: true,
      },
      // Proxy Reverie API calls to avoid CORS in development
      '/reverie': {
        target: 'https://revapi.reverieinc.com',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/reverie/, ''),
        secure: true,
      },
    },
  },
})
