import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import path from 'path'

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  server: {
    host: '0.0.0.0', 
    proxy: {
      '/api': {
        target: 'http://192.168.61.94:5021', // URL Backend gốc (bỏ phần /api ở đuôi đi)
        changeOrigin: true,
        secure: false, // Bắt buộc false vì bạn không dùng HTTPS
      },
    },
  },
})
