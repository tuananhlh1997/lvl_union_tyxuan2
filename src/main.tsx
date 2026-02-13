import React from 'react'
import ReactDOM from 'react-dom/client'
import { Buffer } from 'buffer'

// Polyfill Buffer for browser environment
globalThis.Buffer = Buffer
import App from './app/App'
import { Toaster } from '@/components/ui/toaster'
import './index.css'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { router } from './app/router'
import { setNavigate } from './shared/axios'

// Inject router navigation into axios to handle redirects outside components
setNavigate((path) => router.navigate(path));

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 10 * 60 * 1000, // 10 minutes - Data stays fresh
      gcTime: 30 * 60 * 1000, // 30 minutes - Keep in cache (renamed from cacheTime in v5)
      retry: 1,
      retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 30000), // Exponential backoff
      refetchOnWindowFocus: false,
      refetchOnMount: false, // Don't refetch on component mount if data exists
      refetchOnReconnect: false,
      networkMode: 'offlineFirst', // Ưu tiên cache khi offline
    },
    mutations: {
      retry: 1,
      retryDelay: 1000,
    },
  },
});

// Render immediately for optimal LCP
ReactDOM.createRoot(document.getElementById('root')!).render(
  <QueryClientProvider client={queryClient}>
    <App />
    <Toaster />
  </QueryClientProvider>
)
