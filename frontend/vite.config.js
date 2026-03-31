import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      '/auth': 'http://127.0.0.1:8001',
      '/port': 'http://127.0.0.1:8001',
      '/operators': 'http://127.0.0.1:8001',
      '/otp': 'http://127.0.0.1:8001',
      '/admin': 'http://127.0.0.1:8001',
      '/documents': 'http://127.0.0.1:8001'
    }
  }
})
