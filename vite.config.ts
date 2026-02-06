import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import path from 'path'

export default defineConfig(({ mode }) => ({
  plugins: [react()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  optimizeDeps: {
    include: ['lottie-web'],
    esbuildOptions: {
      // Chuyển đổi CommonJS modules thành ESM
      plugins: [],
    },
  },
  server: {
    host: '0.0.0.0',
    port: 5173,
    proxy: {
      '/api/auth-server': {
        target: 'http://192.168.61.94:5021',
        changeOrigin: true,
        secure: false,
      },


      '/api': {
        target: 'http://192.168.61.94:3333',
        changeOrigin: true,
        secure: false,
        configure: (proxy, options) => {
          proxy.on('proxyReq', (proxyReq, req) => {
            const realIp = req.socket.remoteAddress?.replace('::ffff:', '') || '';
            proxyReq.setHeader('X-Forwarded-For', realIp);
            proxyReq.setHeader('X-Real-IP', realIp);
          });
        },
      },
    },
  },
  // Loại bỏ console.log và debugger trong production
  esbuild: {
    drop: mode === 'production' ? ['console', 'debugger'] : [],
  },
  build: {
    // Tắt source maps trong production để ẩn source code
    sourcemap: false,
    cssSourcemap: false,
    // Minify options
    minify: 'esbuild',
    // Cảnh báo khi chunk quá lớn (1500 KB)
    chunkSizeWarningLimit: 1500,
    // Target modern browsers
    target: 'es2020',
    // CSS code splitting
    cssCodeSplit: true,
    commonjsOptions: {
      include: [/lottie-web/, /node_modules/],
      transformMixedEsModules: true,
    },
    rollupOptions: {
      output: {
        // Function-based manualChunks for safer splitting
        manualChunks(id) {
          // Core React - luôn cần
          if (id.includes('node_modules/react') || id.includes('node_modules/react-dom') || id.includes('node_modules/react-router')) {
            return 'vendor-react';
          }
          // React Query & State
          if (id.includes('@tanstack/react-query') || id.includes('zustand')) {
            return 'vendor-query';
          }
          // Axios
          if (id.includes('node_modules/axios')) {
            return 'vendor-axios';
          }
          // Radix UI
          if (id.includes('@radix-ui')) {
            return 'vendor-ui';
          }
          // AG Grid - lazy load
          if (id.includes('ag-grid')) {
            return 'vendor-table';
          }
          // Excel libraries - lazy load
          if (id.includes('xlsx') || id.includes('exceljs') || id.includes('file-saver')) {
            return 'vendor-excel';
          }
          // PDF libraries - split to avoid circular dependency issues
          // react-pdf and pdfjs-dist should be together
          if (id.includes('pdfjs-dist') || id.includes('node_modules/react-pdf')) {
            return 'vendor-pdf-viewer';
          }
          // @react-pdf/renderer - separate chunk
          if (id.includes('@react-pdf/renderer') || id.includes('@react-pdf/')) {
            return 'vendor-pdf-renderer';
          }
          // jspdf and pdfmake - separate chunk for PDF generation
          if (id.includes('jspdf') || id.includes('pdfmake')) {
            return 'vendor-pdf-generator';
          }
          // Icons
          if (id.includes('lucide-react') || id.includes('react-icons')) {
            return 'vendor-icons';
          }
          // Lottie
          if (id.includes('lottie')) {
            return 'vendor-lottie';
          }
        },
      },
    },
  },
}))
