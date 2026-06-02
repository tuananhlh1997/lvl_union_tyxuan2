import React from 'react'
import ReactDOM from 'react-dom/client'
import { Buffer } from 'buffer'

// Polyfill Buffer for browser environment
globalThis.Buffer = Buffer
import AppComponent from './app/App'
import './index.css'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { router } from './app/router'
import { setNavigate } from './shared/axios'
import { ConfigProvider, App, type ThemeConfig } from 'antd'
import viVN from 'antd/locale/vi_VN'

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

// Ant Design theme - Modern HRM Style (Red/Orange palette for Union)
const antdTheme: ThemeConfig = {
  token: {
    colorPrimary: '#1677ff', // Vibrant Rose/Red
    colorInfo: '#0ea5e9',
    colorSuccess: '#10b981',
    colorWarning: '#f59e0b',
    colorError: '#ef4444',
    borderRadius: 8,
    fontSize: 13,
    fontFamily: "'Inter', system-ui, sans-serif",
    colorBgContainer: '#ffffff',
    colorTextBase: '#1f2937',
    boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1), 0 2px 4px -2px rgb(0 0 0 / 0.1)',
  },
  components: {
    Table: {
      headerBg: '#f9fafb',
      headerColor: '#4b5563',
      rowHoverBg: '#e6f4ff',
      borderColor: '#f3f4f6',
      cellPaddingBlockSM: 6,
      cellPaddingInlineSM: 12,
      headerSplitColor: 'transparent',
      fontSize: 12,
      fontWeightStrong: 600,
    },
    Button: {
      controlHeightSM: 30,
      paddingInlineSM: 12,
      borderRadiusSM: 6,
      fontWeight: 500,
    },
    Select: {
      controlHeightSM: 30,
      borderRadiusSM: 6,
    },
    Input: {
      controlHeightSM: 30,
      borderRadiusSM: 6,
    },
    Modal: {
      headerBg: '#ffffff',
      titleFontSize: 16,
      titleColor: '#111827',
      paddingContentHorizontal: 24,
      paddingMD: 20,
    },
    Card: {
      boxShadowTertiary: '0 1px 3px 0 rgb(0 0 0 / 0.1), 0 1px 2px -1px rgb(0 0 0 / 0.1)',
    }
  },
}

// Render immediately for optimal LCP
ReactDOM.createRoot(document.getElementById('root')!).render(
  <ConfigProvider locale={viVN} theme={antdTheme}>
    <App>
      <QueryClientProvider client={queryClient}>
        <AppComponent />
      </QueryClientProvider>
    </App>
  </ConfigProvider>
)

