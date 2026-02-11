import { useState, useEffect, useMemo, useCallback, lazy, Suspense } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import { useLanguage } from '@/shared/i18n/useLanguage'
import { SidebarProvider } from '@/modules/menu/SidebarContext'
// Tree-shake: import specific icons instead of barrel import
import { FiX } from 'react-icons/fi'
import { useSplitPanelStore } from './split-panel-store'
import { useHistoryStore } from './history-store'
import { useAuthStore } from '../auth/authStore'
import { APP_VERSION, fetchVersion } from '@/config/appVersion'
import { authAPI } from '../auth/api'
import { clearAllPageSessionStorage, clearSessionStorageForPage } from './clearSessionStorage'
import { useExcelConfigUIStore } from '@/shared/utils/excelConfigStore'

// Lazy load non-critical components for better LCP
const Sidebar = lazy(() => import('@/modules/menu/Sidebar'))
const HistorySidebar = lazy(() => import('./HistorySidebar'))
import SplitPanel from './SplitPanel'
const ConnectionMonitor = lazy(() => import('@/shared/ConnectionMonitor').then(m => ({ default: m.ConnectionMonitor })))
const ExcelConfigPanel = lazy(() => import('@/shared/components/ExcelConfigPanel').then(m => ({ default: m.ExcelConfigPanel })))

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { Phone, Mail, User as UserIcon, Crown } from 'lucide-react'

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
  const storedIpAddress = useAuthStore((s) => s.ipAddress)
  const isCDRoute = systemType === 'CD'

  // Use stored IP only. Do NOT fallback to window.location.hostname which is the server IP.
  const displayIp = storedIpAddress;

  // State để lưu version info và trigger re-render khi fetch xong
  const [versionInfo, setVersionInfo] = useState({ version: '...', copyright: '' });
  const [showContactInfo, setShowContactInfo] = useState(false);

  useEffect(() => {
    // Fetch version from server based on route
    const appType = isCDRoute ? 'cd' : 'hr';
    fetchVersion(appType).then(v => {
      setVersionInfo({ version: v.version, copyright: v.copyright });
    });
    // Fetch IP address
    authAPI.getIpAddress().then(res => {
      if (res?.data) {
        useAuthStore.getState().setIpAddress(res.data);
      }
    }).catch(err => console.error('[HomePage] Failed to fetch IP:', err));
  }, [isCDRoute]);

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

      {/* Removed sidebar tab - moved to breadcrumb area */}

      <Suspense fallback={null}>
        <HistorySidebar isOpen={showHistorySidebar} onClose={() => setShowHistorySidebar(false)} />
      </Suspense>

      {hasItems && (
        <div className="fixed top-12 left-0 right-0 z-40 h-10 overflow-hidden">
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

          {/* Bottom border with gradient */}
          <div className={`absolute bottom-0 left-0 right-0 h-[1px] bg-gradient-to-r ${isCDRoute
            ? 'from-red-300 via-red-100 to-transparent'
            : 'from-blue-300 via-blue-100 to-transparent'}`}
          />

          {/* Content - Tabs */}
          <div className="relative h-full px-3 flex items-center gap-1.5">


            {/* Tab count and close all button */}
            <div className="flex-shrink-0 flex items-center gap-1.5 mr-1">
              {/* Tab count badge */}
              <div className={`flex items-center justify-center gap-0.5 px-2.5 py-1 rounded-full text-xs font-bold border shadow-sm transition-all select-none ${itemCount >= 5
                ? 'bg-red-500 text-white border-red-600'
                : itemCount === 4
                  ? 'bg-amber-100 text-amber-700 border-amber-300'
                  : isCDRoute
                    ? 'bg-white text-red-600 border-red-200 hover:border-red-300'
                    : 'bg-white text-blue-600 border-blue-200 hover:border-blue-300'
                }`}>
                <span className="text-sm font-bold">{itemCount}</span>
                <span className="text-xs opacity-40 mx-0.5">/</span>
                <span className="text-sm font-bold">5</span>
              </div>

              {/* Close all button */}
              <button
                onClick={handleCloseAll}
                className="p-1 rounded hover:bg-red-100 text-gray-500 hover:text-red-600 transition-colors"
                title={t.home.closeAll}
              >
                <FiX size={14} />
              </button>
            </div>

            {/* Separator */}
            <div className={`h-4 w-px ${isCDRoute ? 'bg-red-200' : 'bg-blue-200'}`} />

            {/* Tab limit warning */}
            {isAtLimit && (
              <div className="flex-shrink-0 px-1.5 py-0.5 bg-red-100 border border-red-200 rounded text-[10px] text-red-600 font-medium">
                ⚠️ {t.home.tabLimit}
              </div>
            )}

            {/* Tabs container - scrollable */}
            <div className="flex-1 flex items-center gap-1 overflow-x-auto scrollbar-hide">
              {firstPanel?.items.map((item) => (
                <div
                  key={item.id}
                  className={`group flex-shrink-0 flex items-center gap-1 pl-2.5 pr-1 py-1 rounded-md text-xs transition-all duration-150 cursor-pointer border ${firstPanel.activeItemId === item.id
                    ? isCDRoute
                      ? 'bg-gradient-to-r from-red-500 to-red-600 text-white border-red-600 shadow-sm'
                      : 'bg-gradient-to-r from-blue-500 to-blue-600 text-white border-blue-600 shadow-sm'
                    : isCDRoute
                      ? 'bg-white/70 text-gray-700 border-red-200 hover:bg-red-50 hover:border-red-300'
                      : 'bg-white/70 text-gray-700 border-blue-200 hover:bg-blue-50 hover:border-blue-300'
                    }`}
                >
                  <button
                    onClick={() => handleItemClick(item.id, item.path)}
                    className="font-medium whitespace-nowrap"
                  >
                    {item.label}
                  </button>
                  <button
                    onClick={(e) => {
                      e.stopPropagation()
                      handleRemoveItem(item.id)
                    }}
                    className={`flex-shrink-0 p-0.5 rounded transition-all ${firstPanel.activeItemId === item.id
                      ? 'opacity-70 hover:opacity-100 hover:bg-white/20'
                      : 'opacity-0 group-hover:opacity-100 hover:bg-red-100 hover:text-red-600'
                      }`}
                  >
                    <FiX size={12} />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      <div className="flex-1 flex flex-col overflow-hidden" style={{ paddingTop: hasItems ? '88px' : '48px' }}>
        <div className={`flex-1 overflow-hidden ${isHomePage && panels.every(p => p.items.length === 0) ? '' : 'px-2 pb-2'}`}>
          <div className="h-full overflow-hidden">
            {isHomePage && panels.every(p => p.items.length === 0) ? (
              <div className="h-full flex items-center justify-center relative overflow-hidden bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100">

                {/* Enhanced Wave Background with deeper blues */}
                <div className="absolute inset-0 z-0">
                  <svg className="w-full h-full" preserveAspectRatio="none" viewBox="0 0 1440 800">
                    <defs>
                      <linearGradient id="homeWaveGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                        <stop offset="0%" stopColor={isCDRoute ? '#dc2626' : '#4f46e5'} stopOpacity="0.6" />
                        <stop offset="50%" stopColor={isCDRoute ? '#ef4444' : '#1d4ed8'} stopOpacity="0.8" />
                        <stop offset="100%" stopColor={isCDRoute ? '#f87171' : '#2563eb'} stopOpacity="0.6" />
                      </linearGradient>
                      <linearGradient id="homeWaveGrad2" x1="0%" y1="0%" x2="100%" y2="0%">
                        <stop offset="0%" stopColor={isCDRoute ? '#b91c1c' : '#1e40af'} stopOpacity="0.4" />
                        <stop offset="50%" stopColor={isCDRoute ? '#dc2626' : '#1d4ed8'} stopOpacity="0.5" />
                        <stop offset="100%" stopColor={isCDRoute ? '#ef4444' : '#2563eb'} stopOpacity="0.4" />
                      </linearGradient>
                      <linearGradient id="homeWaveGrad3" x1="0%" y1="0%" x2="100%" y2="0%">
                        <stop offset="0%" stopColor={isCDRoute ? '#fca5a5' : '#6366f1'} stopOpacity="0.3" />
                        <stop offset="100%" stopColor={isCDRoute ? '#fecaca' : '#818cf8'} stopOpacity="0.4" />
                      </linearGradient>
                      <radialGradient id="homeGlow" cx="50%" cy="50%" r="50%">
                        <stop offset="0%" stopColor={isCDRoute ? '#fecaca' : '#c7d2fe'} stopOpacity="0.4" />
                        <stop offset="100%" stopColor={isCDRoute ? '#fecaca' : '#c7d2fe'} stopOpacity="0" />
                      </radialGradient>
                    </defs>

                    {/* Background glow effect */}
                    <ellipse cx="720" cy="600" rx="500" ry="200" fill="url(#homeGlow)" />

                    {/* Layer 1 - Deepest wave */}
                    <path
                      d="M0,800 L0,680 Q240,650 480,670 Q720,700 960,660 Q1200,620 1440,660 L1440,800 Z"
                      fill="url(#homeWaveGrad2)"
                    />

                    {/* Layer 2 - Middle wave */}
                    <path
                      d="M0,800 L0,720 Q300,690 600,730 Q900,770 1200,740 Q1350,720 1440,740 L1440,800 Z"
                      fill="url(#homeWaveGrad)"
                      opacity="0.85"
                    />

                    {/* Layer 3 - Top accent wave */}
                    <path
                      d="M0,800 L0,755 Q360,735 720,760 Q1080,790 1440,770 L1440,800 Z"
                      fill="url(#homeWaveGrad3)"
                      opacity="0.7"
                    />

                    {/* Layer 4 - Front subtle wave */}
                    <path
                      d="M0,800 L0,780 Q400,770 800,785 Q1200,800 1440,785 L1440,800 Z"
                      fill={isCDRoute ? '#fecaca' : '#a5b4fc'}
                      opacity="0.5"
                    />
                  </svg>
                </div>

                {/* Floating gradient orbs for depth */}
                <div className={`absolute top-20 right-1/4 w-64 h-64 rounded-full blur-3xl opacity-20 ${isCDRoute ? 'bg-red-500' : 'bg-indigo-500'}`}></div>
                <div className={`absolute bottom-40 left-1/4 w-48 h-48 rounded-full blur-3xl opacity-15 ${isCDRoute ? 'bg-orange-400' : 'bg-blue-600'}`}></div>
                <div className={`absolute top-1/3 left-10 w-32 h-32 rounded-full blur-2xl opacity-20 ${isCDRoute ? 'bg-red-400' : 'bg-cyan-500'}`}></div>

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
                <div
                  onClick={() => setShowContactInfo(true)}
                  className={`
                  absolute bottom-4 right-6 flex items-center gap-3 px-4 py-2 rounded-xl text-xs
                  backdrop-blur-md border shadow-lg cursor-pointer transition-colors
                  ${isCDRoute
                      ? 'bg-white/60 border-red-200/50 text-red-600 shadow-red-100/30 hover:bg-red-50/50'
                      : 'bg-white/60 border-blue-200/50 text-blue-600 shadow-blue-100/30 hover:bg-blue-50/50'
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
                    <span className="font-semibold">v{versionInfo.version}</span>
                  </div>

                  <span className={`${isCDRoute ? 'text-red-200' : 'text-blue-200'}`}>|</span>

                  {/* Copyright */}
                  <span className={`font-bold tracking-wide ${isCDRoute ? 'text-red-500' : 'text-blue-500'}`}>
                    {versionInfo.copyright}
                  </span>
                </div>


              </div>
            ) : (
              <SplitPanel />
            )}
          </div>
        </div>
      </div>



      {/* Excel Config Panel - Floating button bottom right */}
      <Suspense fallback={null}>
        <ExcelConfigPanel />
      </Suspense>

      <Dialog open={showContactInfo} onOpenChange={setShowContactInfo}>
        <DialogContent className="max-w-lg bg-white p-5">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-lg text-gray-800">
              <UserIcon className="h-5 w-5 text-blue-600" />
              Thông tin liên hệ hỗ trợ
            </DialogTitle>
            <DialogDescription className="text-xs">
              Đội ngũ phát triển IT HR B Team
            </DialogDescription>
          </DialogHeader>

          <div className="mt-2 space-y-4">
            {/* Hotline */}
            <div className="flex items-center justify-between px-4 py-3 bg-gradient-to-r from-blue-50 to-indigo-50 text-blue-900 rounded-lg border border-blue-100 shadow-sm">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-white rounded-full shadow-sm text-blue-600">
                  <Phone className="h-5 w-5" />
                </div>
                <span className="text-sm font-bold uppercase tracking-wider text-blue-600">Hotline nội bộ</span>
              </div>
              <span className="text-2xl font-black tracking-tight text-blue-700">354</span>
            </div>

            {/* Table */}
            <div className="border rounded-lg overflow-hidden shadow-sm">
              <Table>
                <TableHeader>
                  <TableRow className="bg-gray-50/80 hover:bg-gray-50/80 h-9">
                    <TableHead className="w-[80px] font-semibold text-gray-600 text-xs py-2">ID</TableHead>
                    <TableHead className="font-semibold text-gray-600 text-xs py-2">Họ và tên</TableHead>
                    <TableHead className="font-semibold text-gray-600 text-xs py-2 text-right pr-4">Email</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {[
                    { id: '78917', name: 'BIỆN CÔNG KHOA', email: 'khoait@tyxuan2.com.vn', role: 'leader' },
                    { id: '86230', name: 'LÊ HOÀNG TUẤN ANH', email: 'tuananhlh@tyxuan2.com.vn', role: 'member' },
                    { id: 'B119310', name: 'TRẦN LÂM', email: 'tranlam@tyxuan2.com.vn', role: 'member' },
                  ].map((contact) => (
                    <TableRow
                      key={contact.id}
                      className={`transition-colors h-10 ${contact.role === 'leader' ? 'bg-yellow-50/60 hover:bg-yellow-100/60' : 'hover:bg-blue-50/50'}`}
                    >
                      <TableCell className="font-medium text-gray-900 text-xs py-2">{contact.id}</TableCell>
                      <TableCell className="py-2">
                        <div className="flex items-center gap-1.5">
                          <span className={`text-xs ${contact.role === 'leader' ? 'font-bold text-gray-900' : 'text-gray-700 font-medium'}`}>
                            {contact.name}
                          </span>
                          {contact.role === 'leader' && (
                            <span className="inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-bold bg-yellow-200 text-yellow-800 border border-yellow-300 gap-0.5">
                              <Crown size={10} className="fill-yellow-600 text-yellow-700" />
                              Leader
                            </span>
                          )}
                        </div>
                      </TableCell>
                      <TableCell className="py-2 text-right">
                        <a href={`mailto:${contact.email}`} className="inline-flex items-center gap-1.5 text-blue-600 hover:text-blue-700 hover:underline font-medium text-xs justify-end">
                          {contact.email.split('@')[0]}
                          <Mail className="h-3 w-3" />
                        </a>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </div>
        </DialogContent>
      </Dialog>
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
