import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      '/auth': 'http://localhost:8080',
      '/customers': 'http://localhost:8080',
      '/vehicles': 'http://localhost:8080',
      '/jobcards': 'http://localhost:8080',
      '/tasks': 'http://localhost:8080',
      '/settings': 'http://localhost:8080',
    }
  }
})
