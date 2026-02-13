import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import path from 'path'
import https from 'https'

// Agent cho HTTPS với self-signed certificate
const httpsAgent = new https.Agent({
  rejectUnauthorized: false
})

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
    port: 8386,
    proxy: {
      // Mock endpoint cho client-ip trong dev mode
      // (Endpoint này chỉ tồn tại trong server.cjs production)
      '/api/client-ip': {
        target: 'http://localhost:5173', // Không quan trọng vì bypass
        bypass: (req, res) => {
          // Lấy IP từ request
          const clientIp = req.headers['x-forwarded-for'] as string
            || req.socket?.remoteAddress
            || '127.0.0.1';
          const cleanIp = clientIp.replace(/^::ffff:/, '').split(',')[0].trim();

          res.setHeader('Content-Type', 'application/json');
          res.end(JSON.stringify({ data: cleanIp, success: true }));
          return false; // Không proxy, đã xử lý xong
        }
      },
      // Mock endpoint cho server-info trong dev mode
      '/api/server-info': {
        target: 'http://localhost:5173',
        bypass: (_req, res) => {
          res.setHeader('Content-Type', 'application/json');
          res.end(JSON.stringify({
            success: true,
            data: {
              authUrl: 'https://192.168.60.13:7777 (Production)',
              backendUrl: 'https://192.168.60.13:7777 (Production)',
              environment: 'development-production-backend',
            }
          }));
          return false;
        }
      },
      // Proxy for Employee Images (bypassing CORS)
      '/HRIS_PersonPhoto': {
        target: 'https://192.168.60.13:7777',
        changeOrigin: true,
        secure: false,
      },
      // AUTH SERVER: Trỏ về Production Server (7777)
      '/api/auth-server': {
        target: 'https://192.168.60.13:7777',
        changeOrigin: true,
        secure: false,
        agent: httpsAgent,
        cookieDomainRewrite: {
          "*": ""
        },
        configure: (proxy, _options) => {
          proxy.on('proxyRes', (proxyRes, req, _res) => {
            if (proxyRes.headers['set-cookie']) {
              proxyRes.headers['set-cookie'] = proxyRes.headers['set-cookie'].map((cookie) => {
                return cookie
                  .replace(/;? ?Secure/gi, '')
                  .replace(/;? ?SameSite=None/gi, '')
                  .replace(/;? ?SameSite=Strict/gi, '');
              });
            }
          });
        }
      },

      // MAIN BACKEND: Trỏ về Production Server (7777)
      '/api': {
        target: 'https://192.168.60.13:7777',
        changeOrigin: true,
        secure: false,
        agent: httpsAgent,
        cookieDomainRewrite: {
          "*": ""
        },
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
