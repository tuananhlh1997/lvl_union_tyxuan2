import { useState, useEffect, useMemo, useCallback, lazy, Suspense } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import { useLanguage } from '@/shared/i18n/useLanguage'
import { SidebarProvider } from '@/modules/menu/SidebarContext'
// Tree-shake: import specific icons instead of barrel import
import { FiX, FiChevronRight, FiClock } from 'react-icons/fi'
import { useSplitPanelStore } from './split-panel-store'
import { useHistoryStore } from './history-store'
import { useAuthStore } from '../auth/authStore'
import { APP_VERSION } from '@/config/appVersion'
import { authAPI } from '../auth/api'
import { clearAllPageSessionStorage, clearSessionStorageForPage } from './clearSessionStorage'
import { useExcelConfigUIStore } from '@/shared/utils/excelConfigStore'

// Lazy load non-critical components for better LCP
const Sidebar = lazy(() => import('@/modules/menu/Sidebar'))
const HistorySidebar = lazy(() => import('./HistorySidebar'))
const SplitPanel = lazy(() => import('./SplitPanel'))
const ConnectionMonitor = lazy(() => import('@/shared/ConnectionMonitor').then(m => ({ default: m.ConnectionMonitor })))
const ExcelConfigPanel = lazy(() => import('@/shared/components/ExcelConfigPanel').then(m => ({ default: m.ExcelConfigPanel })))

function HomePageContent() {
  const user = useAuthStore((s) => s.user)
  const systemType = useAuthStore((s) => s.systemType)
  const navigate = useNavigate()
  const { t, language } = useLanguage()
  // Removed currentTime state - không cần hiển thị giờ nữa
  const location = useLocation()
  // Optimize Zustand subscriptions - only subscribe to what we need
  const firstPanel = useSplitPanelStore((s) => s.panels[0])
  const removeItemFromPanel = useSplitPanelStore((s) => s.removeItemFromPanel)
  const setActiveItem = useSplitPanelStore((s) => s.setActiveItem)
  const clearAll = useSplitPanelStore((s) => s.clearAll)
  const panels = useSplitPanelStore((s) => s.panels)
  const history = useHistoryStore((s) => s.history)
  const removeFromHistory = useHistoryStore((s) => s.removeFromHistory)
  const clearUnpinned = useHistoryStore((s) => s.clearUnpinned)
  const isHomePage = location.pathname === '/home' || location.pathname === '/CD' || location.pathname === '/'
  const [showHistorySidebar, setShowHistorySidebar] = useState(false)
  const [showDropdown, setShowDropdown] = useState(false)
  const storedIpAddress = useAuthStore((s) => s.ipAddress)
  const isCDRoute = systemType === 'CD'

  // Use stored IP only. Do NOT fallback to window.location.hostname which is the server IP.
  const displayIp = storedIpAddress;

  useEffect(() => {
    authAPI.getIpAddress().then(res => {
      if (res?.data) {
        useAuthStore.getState().setIpAddress(res.data);
        console.log('[HomePage] Fetched IP from API:', res.data);
      }
    }).catch(err => console.error('[HomePage] Failed to fetch IP:', err));
  }, []);

  // Memoize computed values to prevent unnecessary re-renders
  const itemCount = useMemo(() => firstPanel?.items.length || 0, [firstPanel?.items.length])
  const hasItems = useMemo(() => itemCount > 0, [itemCount])
  const isAtLimit = useMemo(() => itemCount >= 5, [itemCount])

  // Removed time interval - không cần cập nhật giờ mỗi giây nữa

  const handleCloseAll = useCallback(() => {
    clearAll()
    clearAllPageSessionStorage()
    clearUnpinned()
    const homeRoute = isCDRoute ? '/CD' : '/home'
    navigate(homeRoute)
    setShowDropdown(false)
  }, [clearAll, clearUnpinned, navigate, isCDRoute])

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.ctrlKey && e.key === 'k') {
        e.preventDefault()
        if (!isHomePage) {
          setShowHistorySidebar(prev => !prev)
        }
      }
      if (e.altKey && e.key === 'e') {
        e.preventDefault()
        useExcelConfigUIStore.getState().toggleOpen()
      }
      if (e.altKey && e.key === 'x') {
        e.preventDefault()
        handleCloseAll()
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [isHomePage, handleCloseAll])



  // Memoize event handlers to prevent re-renders
  const handleCloseDropdown = useCallback(() => {
    setShowDropdown(false)
  }, [])

  const handleToggleDropdown = useCallback(() => {
    setShowDropdown(prev => !prev)
  }, [])

  const handleItemClick = useCallback((itemId: string, itemPath: string) => {
    setActiveItem(firstPanel.id, itemId)
    navigate(itemPath)
  }, [firstPanel?.id, setActiveItem, navigate])

  const handleRemoveItem = useCallback((itemId: string) => {
    removeItemFromPanel(firstPanel.id, itemId)
    clearSessionStorageForPage(itemId)
    const historyItem = history.find(h => h.id === itemId)
    if (historyItem && !historyItem.pinned) {
      removeFromHistory(itemId)
    }
  }, [firstPanel?.id, removeItemFromPanel, history, removeFromHistory])

  const getTranslation = (key: string) => {
    const keys = key.split('.')
    let value: any = t
    for (const k of keys) {
      value = value?.[k]
    }
    return value || key
  }

  const getCurrentTime = () => {
    const now = new Date()
    const hours = now.getHours()
    if (hours < 12) return getTranslation('home.greetingMorning')
    if (hours < 18) return getTranslation('home.greetingAfternoon')
    return getTranslation('home.greetingEvening')
  }



  const getSystemName = () => {
    // CD route uses cdSystemName, HR route uses systemName from translations
    return location.pathname === '/CD' ? t.home.cdSystemName : t.home.systemName
  }

  // Hàm bỏ dấu tiếng Việt
  const removeVietnameseAccents = (str: string) => {
    return str
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/đ/g, 'd')
      .replace(/Đ/g, 'D')
  }

  return (
    <div className="h-screen flex flex-col bg-white">
      <Suspense fallback={null}>
        <ConnectionMonitor />
      </Suspense>

      <Suspense fallback={
        <nav className="fixed top-0 left-0 right-0 z-50 h-12 bg-white border-b border-gray-100">
          <div className="h-full px-4 flex items-center gap-4">
            <div className="h-8 w-8 rounded bg-gray-200 animate-pulse"></div>
            <div className="flex flex-col gap-0.5">
              <div className="h-4 w-8 rounded bg-gray-200 animate-pulse"></div>
              <div className="h-2 w-12 rounded bg-gray-100 animate-pulse"></div>
            </div>
            <div className="h-6 w-px bg-gray-200"></div>
            <div className="flex items-center gap-2">
              <div className="h-6 w-16 rounded bg-gray-200 animate-pulse"></div>
              <div className="h-6 w-20 rounded bg-gray-200 animate-pulse"></div>
              <div className="h-6 w-14 rounded bg-gray-200 animate-pulse"></div>
            </div>
          </div>
        </nav>
      }>
        <Sidebar />
      </Suspense>

      {!isHomePage && (
        <div
          className="fixed right-0 top-1/2 -translate-y-1/2 z-50"
          style={{ marginTop: '24px' }}
        >
          <button
            onClick={handleToggleDropdown}
            className={`text-white px-2 py-3 rounded-l-lg shadow-lg transition-all flex flex-col items-center gap-1 ${isAtLimit ? 'bg-red-600 hover:bg-red-700' : 'bg-blue-600 hover:bg-blue-700'
              }`}
          >
            <FiChevronRight size={18} className={`transition-transform ${showDropdown ? '' : 'rotate-180'}`} />
            <span className="text-xs font-bold">{itemCount}</span>
          </button>

          {showDropdown && hasItems && (
            <>
              <div className="fixed inset-0 z-40" onClick={handleCloseDropdown} />
              <div className={`absolute right-full mr-3 top-0 w-64 bg-white border rounded-xl shadow-2xl overflow-hidden z-50 ${isCDRoute ? 'border-red-200' : 'border-blue-200'}`}>
                {/* Header */}
                <div className={`px-3 py-2.5 ${isCDRoute ? 'bg-gradient-to-r from-red-50 to-red-100/50' : 'bg-gradient-to-r from-blue-50 to-blue-100/50'}`}>
                  <div className="flex items-center justify-between">
                    <div className={`flex items-center gap-2 text-sm font-semibold ${isCDRoute ? 'text-red-700' : 'text-blue-700'}`}>
                      <div className={`p-1 rounded-md ${isCDRoute ? 'bg-red-100' : 'bg-blue-100'}`}>
                        <FiClock size={14} />
                      </div>
                      <span>{t.home.openTabs}</span>
                    </div>
                    <div className={`px-2 py-0.5 rounded-full text-xs font-bold ${isAtLimit
                      ? 'bg-red-500 text-white'
                      : isCDRoute ? 'bg-red-200 text-red-700' : 'bg-blue-200 text-blue-700'}`}>
                      {itemCount}/5
                    </div>
                  </div>
                  {/* Progress bar */}
                  <div className="mt-2 h-1.5 bg-gray-200 rounded-full overflow-hidden">
                    <div
                      className={`h-full transition-all duration-300 rounded-full ${isAtLimit
                        ? 'bg-red-500'
                        : isCDRoute ? 'bg-red-400' : 'bg-blue-500'}`}
                      style={{ width: `${(itemCount / 5) * 100}%` }}
                    />
                  </div>
                </div>

                {isAtLimit && (
                  <div className="mx-3 mt-2 px-2.5 py-1.5 bg-red-50 border border-red-200 rounded-lg text-xs text-red-600 flex items-center gap-1.5">
                    <span className="text-red-500">⚠️</span>
                    <span className="font-medium">{t.home.tabLimit}</span>
                  </div>
                )}

                {/* Items list */}
                <div className="p-2 space-y-1 max-h-72 overflow-y-auto">
                  {firstPanel?.items.map((item, index) => (
                    <div
                      key={item.id}
                      className={`group flex items-center gap-2 px-2.5 py-2 rounded-lg text-sm transition-all duration-150 cursor-pointer ${firstPanel.activeItemId === item.id
                        ? isCDRoute
                          ? 'bg-red-100 text-red-700 font-medium shadow-sm'
                          : 'bg-blue-100 text-blue-700 font-medium shadow-sm'
                        : 'hover:bg-gray-100 text-gray-700'
                        }`}
                    >
                      {/* Index number */}
                      <span className={`flex-shrink-0 w-5 h-5 rounded text-xs font-bold flex items-center justify-center ${firstPanel.activeItemId === item.id
                        ? isCDRoute ? 'bg-red-500 text-white' : 'bg-blue-500 text-white'
                        : 'bg-gray-200 text-gray-500'
                        }`}>
                        {index + 1}
                      </span>
                      <button
                        onClick={() => handleItemClick(item.id, item.path)}
                        className="flex-1 text-left truncate"
                      >
                        {item.label}
                      </button>
                      <button
                        onClick={(e) => {
                          e.stopPropagation()
                          handleRemoveItem(item.id)
                        }}
                        className="flex-shrink-0 p-1 rounded opacity-0 group-hover:opacity-100 hover:bg-red-100 hover:text-red-600 transition-all"
                      >
                        <FiX size={12} />
                      </button>
                    </div>
                  ))}
                </div>

                {/* Footer */}
                <div className="border-t border-gray-100 p-2">
                  <button
                    onClick={handleCloseAll}
                    className="w-full px-3 py-2 text-sm font-medium text-red-600 hover:bg-red-50 rounded-lg transition-colors flex items-center justify-center gap-1.5"
                  >
                    <FiX size={14} />
                    {t.home.closeAll}
                  </button>
                </div>
              </div>
            </>
          )}
        </div>
      )}

      <Suspense fallback={null}>
        <HistorySidebar isOpen={showHistorySidebar} onClose={() => setShowHistorySidebar(false)} />
      </Suspense>

      {panels[0]?.activeItemId && (
        <div className="fixed top-12 left-0 right-0 z-40 h-8 overflow-hidden">
          {/* Glassmorphism background with subtle gradient */}
          <div className={`absolute inset-0 backdrop-blur-md ${isCDRoute
            ? 'bg-gradient-to-r from-red-50/90 via-white/80 to-white/70'
            : 'bg-gradient-to-r from-blue-50/90 via-white/80 to-white/70'}`}
          />

          {/* Subtle grid pattern overlay */}
          <div
            className="absolute inset-0 opacity-[0.03]"
            style={{
              backgroundImage: `linear-gradient(${isCDRoute ? '#ef4444' : '#3b82f6'} 1px, transparent 1px),
                                linear-gradient(90deg, ${isCDRoute ? '#ef4444' : '#3b82f6'} 1px, transparent 1px)`,
              backgroundSize: '20px 20px',
            }}
          />



          {/* Floating glow orbs - subtle background decoration */}
          <div className={`absolute -left-4 top-1/2 -translate-y-1/2 w-16 h-16 rounded-full blur-2xl opacity-30 ${isCDRoute
            ? 'bg-red-400'
            : 'bg-blue-400'}`}
          />
          <div className={`absolute left-20 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full blur-xl opacity-20 ${isCDRoute
            ? 'bg-red-300'
            : 'bg-blue-300'}`}
          />

          {/* Decorative diagonal lines */}
          <svg className="absolute inset-0 w-full h-full pointer-events-none" preserveAspectRatio="none">
            <defs>
              <linearGradient id="lineGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor={isCDRoute ? '#ef4444' : '#3b82f6'} stopOpacity="0.15" />
                <stop offset="50%" stopColor={isCDRoute ? '#ef4444' : '#3b82f6'} stopOpacity="0.05" />
                <stop offset="100%" stopColor={isCDRoute ? '#ef4444' : '#3b82f6'} stopOpacity="0" />
              </linearGradient>
            </defs>
            <line x1="0" y1="100%" x2="15%" y2="0" stroke="url(#lineGrad)" strokeWidth="1" />
            <line x1="2%" y1="100%" x2="18%" y2="0" stroke="url(#lineGrad)" strokeWidth="0.5" />
            <line x1="4%" y1="100%" x2="22%" y2="0" stroke="url(#lineGrad)" strokeWidth="0.5" />
          </svg>

          {/* Bottom border with gradient */}
          <div className={`absolute bottom-0 left-0 right-0 h-[1px] bg-gradient-to-r ${isCDRoute
            ? 'from-red-300 via-red-100 to-transparent'
            : 'from-blue-300 via-blue-100 to-transparent'}`}
          />

          {/* Content */}
          <div className="relative h-full px-4 flex items-center gap-2.5">
            {/* Home button with pill style */}
            <button
              onClick={() => {
                useSplitPanelStore.getState().clearAll()
                clearAllPageSessionStorage()
                navigate(isCDRoute ? '/CD' : '/')
              }}
              className={`group flex items-center gap-1.5 px-2 py-0.5 rounded-full text-xs font-semibold transition-all duration-200 ${isCDRoute
                ? 'text-red-600 hover:bg-red-100/80 hover:text-red-700'
                : 'text-blue-600 hover:bg-blue-100/80 hover:text-blue-700'
                }`}
            >
              <svg className="w-3 h-3 transition-transform group-hover:scale-110" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
              </svg>
              {t.home.homeMenu}
            </button>

            {/* Chevron separator */}
            <svg className={`w-3.5 h-3.5 ${isCDRoute ? 'text-red-300' : 'text-blue-300'}`} fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 011.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z" clipRule="evenodd" />
            </svg>

            {/* Current page with badge style */}
            <span className={`inline-flex items-center px-2.5 py-0.5 rounded-md text-xs font-bold truncate max-w-[400px] shadow-sm ${isCDRoute
              ? 'bg-gradient-to-r from-red-500 to-red-600 text-white'
              : 'bg-gradient-to-r from-blue-500 to-blue-600 text-white'
              }`}>
              {panels[0].items.find(item => item.id === panels[0].activeItemId)?.label}
            </span>
          </div>
        </div>
      )
      }

      <div className="flex-1 flex flex-col overflow-hidden" style={{ paddingTop: panels[0]?.activeItemId ? '85px' : '48px' }}>
        <div className={`flex-1 overflow-hidden ${isHomePage && panels.every(p => p.items.length === 0) ? '' : 'px-2 pb-2'}`}>
          <div className="h-full overflow-hidden">
            {isHomePage && panels.every(p => p.items.length === 0) ? (
              <div className="h-full flex items-center justify-center relative overflow-hidden bg-white">

                {/* Wave Background - Matching Sidebar & Breadcrumb */}
                <div className="absolute inset-0 z-0 opacity-30">
                  <svg className="w-full h-full" preserveAspectRatio="none" viewBox="0 0 1440 800">
                    <defs>
                      <linearGradient id="homeWaveGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                        <stop offset="0%" stopColor={isCDRoute ? '#fecaca' : '#93c5fd'} stopOpacity="0.7" />
                        <stop offset="50%" stopColor={isCDRoute ? '#f87171' : '#3b82f6'} stopOpacity="0.9" />
                        <stop offset="100%" stopColor={isCDRoute ? '#fca5a5' : '#60a5fa'} stopOpacity="0.7" />
                      </linearGradient>
                      <linearGradient id="homeWaveGrad2" x1="0%" y1="0%" x2="100%" y2="0%">
                        <stop offset="0%" stopColor={isCDRoute ? '#f87171' : '#3b82f6'} stopOpacity="0.5" />
                        <stop offset="100%" stopColor={isCDRoute ? '#fca5a5' : '#2563eb'} stopOpacity="0.6" />
                      </linearGradient>
                    </defs>

                    {/* Layer 1 - Deepest */}
                    <path
                      d="M0,800 L0,680 Q360,650 720,700 Q1080,760 1440,720 L1440,800 Z"
                      fill="url(#homeWaveGrad2)"
                    />

                    {/* Layer 2 - Middle */}
                    <path
                      d="M0,800 L0,740 Q360,710 720,750 Q1080,800 1440,760 L1440,800 Z"
                      fill="url(#homeWaveGrad)"
                      opacity="0.8"
                    />

                    {/* Layer 3 - Front/Accent */}
                    <path
                      d="M0,800 L0,770 Q400,750 800,780 Q1200,820 1440,780 L1440,800 Z"
                      fill={isCDRoute ? '#fee2e2' : '#bfdbfe'}
                      opacity="0.6"
                    />
                  </svg>
                </div>

                {/* Decorative particles/blobs floating (kept from sidebar style) */}
                <div className={`absolute top-1/4 left-1/4 w-2 h-2 rounded-full ${isCDRoute ? 'bg-red-400' : 'bg-blue-400'} opacity-40 animate-pulse`}></div>
                <div className={`absolute top-1/3 right-1/4 w-3 h-3 rounded-full ${isCDRoute ? 'bg-orange-300' : 'bg-indigo-300'} opacity-30`}></div>
                <div className={`absolute bottom-1/3 left-1/3 w-2 h-2 rounded-full ${isCDRoute ? 'bg-red-300' : 'bg-blue-300'} opacity-20`}></div>

                {/* Main content - no card */}
                <div className="relative z-10 text-center">
                  <p className={`text-base font-medium mb-3 ${isCDRoute ? 'text-red-500' : 'text-blue-500'}`}>
                    {getCurrentTime()}
                  </p>
                  <h1
                    className={`text-3xl font-bold mb-2 ${isCDRoute ? 'text-red-600' : 'text-blue-600'}`}
                    style={{ minHeight: '2.5rem' }}
                  >
                    {language === 'vi' ? (user?.fullName || 'User') : removeVietnameseAccents(user?.fullName || 'User')}
                  </h1>
                  <p className="text-base text-gray-500 mb-3">
                    {getTranslation('home.welcomeMessage')} <span className={`font-semibold ${isCDRoute ? 'text-red-600' : 'text-blue-600'}`}>{getSystemName()}</span>
                  </p>
                  <p className="text-sm text-gray-400">{t.home.selectMenuToStart}</p>
                  <p className="text-xs text-gray-400 mt-2">{t.home.pressAltXToClose}</p>
                </div>

                {/* Version & Server info - enhanced glassmorphism */}
                <div className={`
                  absolute bottom-4 right-6 flex items-center gap-3 px-4 py-2 rounded-xl text-xs
                  backdrop-blur-md border shadow-lg
                  ${isCDRoute
                    ? 'bg-white/60 border-red-200/50 text-red-600 shadow-red-100/30'
                    : 'bg-white/60 border-blue-200/50 text-blue-600 shadow-blue-100/30'
                  }
                `}>
                  {/* Server Status & IP */}
                  <div className="flex items-center gap-1.5" title="IP Address provided by public service">
                    <span className="inline-flex rounded-full h-2 w-2 bg-green-500 animate-pulse"></span>
                    <span className="font-sans text-gray-600 font-medium">
                      {displayIp}
                    </span>
                  </div>

                  <span className={`${isCDRoute ? 'text-red-200' : 'text-blue-200'}`}>|</span>

                  {/* Version */}
                  <div className="flex items-center gap-1.5">
                    <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4" />
                    </svg>
                    <span className="font-semibold">v{APP_VERSION.version}</span>
                  </div>

                  <span className={`${isCDRoute ? 'text-red-200' : 'text-blue-200'}`}>|</span>

                  {/* Copyright */}
                  <span className="text-gray-500">{APP_VERSION.copyright}</span>
                </div>


              </div>
            ) : (
              <Suspense fallback={<div className="flex items-center justify-center h-full"><div className="text-gray-400">Loading...</div></div>}>
                <SplitPanel />
              </Suspense>
            )}
          </div>
        </div>
      </div>



      {/* Excel Config Panel - Floating button bottom right */}
      <Suspense fallback={null}>
        <ExcelConfigPanel />
      </Suspense>
    </div >
  )
}

export default function HomePage() {
  return (
    <SidebarProvider>
      <HomePageContent />
    </SidebarProvider>
  )
}
