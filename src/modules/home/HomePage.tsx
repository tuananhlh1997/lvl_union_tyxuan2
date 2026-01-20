import { useState, useEffect } from 'react'
import { useNavigate, useLocation, Outlet } from 'react-router-dom'
import { useLanguage } from '@/shared/i18n/useLanguage'
import Sidebar from '@/modules/menu/Sidebar'
import { FiLogOut, FiSettings, FiBell, FiMessageCircle } from 'react-icons/fi'
import { type MenuItem } from '@/modules/menu/api'
import { useMenus, useRolePermissions } from '@/modules/menu/hooks'
import * as LucideIcons from 'lucide-react'
import { useTabStore } from './tab-store'
import TabBar from './TabBar'
import ChatBot from './ChatBot'
import { useAuthStore } from '../auth/authStore'
import logoImage from '@/assets/images/lvllogo.png'
import { APP_VERSION } from '@/config/appVersion'
import { ConnectionMonitor } from '@/shared/ConnectionMonitor'

const getIconComponent = (iconName: string) => {
  if (!iconName) return null
  const pascalCase = iconName.split('-').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join('')
  const Icon = (LucideIcons as Record<string, any>)[pascalCase]
  return Icon ? <Icon size={16} /> : null
}

export default function HomePage() {
  const logout = useAuthStore((s) => s.clearAuth)
  const user = useAuthStore((s) => s.user)
  const navigate = useNavigate()
  const { t, language } = useLanguage()
  const [error, setError] = useState<string | null>(null)
  const [showUserMenu, setShowUserMenu] = useState(false)
  const [showChatBot, setShowChatBot] = useState(false)
  const [currentTime, setCurrentTime] = useState(new Date())
  const location = useLocation()
  const { tabs } = useTabStore()
  const isHomePage = location.pathname === '/'
  const { data: menus = [] } = useMenus()
  const { data: permissions = [], isLoading: permissionsLoading } = useRolePermissions()

  useEffect(() => {
    if (isHomePage) {
      useTabStore.getState().clearTabs()
    }
  }, [isHomePage])

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date())
    }, 1000)
    return () => clearInterval(timer)
  }, [])

  const canViewMenu = (menuId: string) => {
    const permission = permissions.find((p) => p.menu_ID === menuId)
    return permission?.can_View ?? false
  }

  const systemMenuItems = menus
    .filter((m: MenuItem) => m.parent_ID === 'HT' && m.is_Active && canViewMenu(m.menu_ID))
    .sort((a, b) => a.sort_Order - b.sort_Order)

  const getMenuName = (menu: MenuItem) => language === 'en' ? menu.menu_Name_EN : menu.menu_Name

  const handleMenuClick = (item: MenuItem) => {
    setShowUserMenu(false)
    if (item.path) {
      const tabId = item.menu_ID
      const tabLabel = getMenuName(item)
      const store = useTabStore.getState()
      const existingTab = store.tabs.find(t => t.id === tabId)
      const wasClosed = store.isTabClosed(tabId)
      
      if (wasClosed) {
        const keyMap: Record<string, string[]> = {
          'DM-LHD': ['contractType_searchTerm'],
          'DM-HV': ['education_searchTerm'],
          'DM-CC': ['certificate_searchTerm'],
          'DM-CCTH': ['computerSkill_searchTerm'],
          'DM-NN': ['foreignLanguage_searchTerm'],
          'DM-TDCM': ['qualification_searchTerm'],
          'DM-TG': ['religion_searchTerm'],
          'DM-DT': ['nation_searchTerm'],
          'DM-QG': ['state_searchTerm'],
          'DM-CVU': ['position_searchTerm'],
          'DM-QD': ['decided_searchTerm'],
          'DM-CV': ['job_searchTerm'],
          'DM-LP': ['vacation_searchTerm'],
          'DM-NCNL': ['monthHoliday_searchTerm'],
          'DM-LBB': ['rating_searchTerm'],
          'DM-BBCVU': ['ratingMoney_searchTerm'],
          'DM-TNLD': ['causesAccident_searchTerm'],
          'NS-KLLD-NNKL': ['reasonDiscipline_searchTerm'],
          'NS-KLLD-BTKL': ['personDiscipline_fromDate', 'personDiscipline_toDate'],
          'NS-KLLD-TKOPTT': ['monthlyUnauthorizedLeave_startDate', 'monthlyUnauthorizedLeave_endDate', 'monthlyUnauthorizedLeave_factory', 'monthlyUnauthorizedLeave_includeTerminated', 'monthlyUnauthorizedLeave_includeTR5'],
          'NS-BB-BBT': ['ratingMonth_type', 'ratingMonth_value', 'ratingMonth_date'],
          'NS-BB-DGTC': ['standardEvaluation_searchTerm'],
          'NS-BB-BBCN': ['endYearRating_searchTerm', 'endYearRating_year', 'endYearRating_type', 'endYearRating_factory', 'endYearRating_rating'],
          'NS-BB-TKBB': ['statisticsRating_year', 'statisticsRating_month', 'statisticsRating_factory', 'statisticsRating_isDetail', 'statisticsRating_isManager'],
          'NS-DKKCB': ['medicalRegister_selectedDepartment', 'medicalRegister_selectedDate'],
          'NS-NS-CNHSNS': ['updateProfile_searchText', 'updateProfile_searchType', 'updateProfile_selectedZone', 'updateProfile_hasSearched'],
          'HT-ND': ['user_searchTerm'],
          'HT-CT': ['program_searchTerm'],
          'HT-PQ': ['permission_searchTerm'],
        }
        const keys = keyMap[tabId] || [`${tabId}_searchTerm`]
        keys.forEach(key => sessionStorage.removeItem(key))
        store.clearClosedTab(tabId)
      }
      
      if (existingTab) {
        store.setActiveTab(tabId)
      } else {
        store.addTab({
          id: tabId,
          label: tabLabel,
          path: item.path,
          component: item.menu_ID,
        })
      }
      navigate(item.path)
    }
  }

  const handleLogout = async () => {
    try {
      setError(null)
      await logout()
      navigate('/login')
    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : String(err)
      setError(errorMsg)
    }
  }

  const getUserInitials = () => {
    const name = user?.fullName || user?.user_ID || 'User'
    const parts = name.split(' ')
    if (parts.length >= 2) {
      return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase()
    }
    return name.substring(0, 2).toUpperCase()
  }

  const getLastTwoNames = () => {
    if (!user?.fullName) return ''
    const parts = user.fullName.split(' ')
    return parts.length >= 2 ? parts.slice(-2).join(' ') : user.fullName
  }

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

  return (
    <div className="h-screen flex flex-col bg-white">
      <ConnectionMonitor />
      <style>{`
        @keyframes fadeIn {
          from {
            opacity: 0;
            transform: translateY(-4px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        @keyframes slideUp {
          from {
            opacity: 0;
            transform: translateY(20px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
      `}</style>
      {/* Header */}
      <header className="shadow-sm sticky top-0 z-50 bg-white border-b border-gray-200">
        <div className="flex justify-between items-center pr-3 py-0">
          <div className="flex items-center gap-3">
            {/* Logo */}
            <div className="pl-2 pr-3 py-1 border-r border-gray-200">
              <img src={logoImage} alt="Logo" className="w-12 h-7" />
            </div>
            <Sidebar />
          </div>
          
          {/* Right Section */}
          <div className="flex items-center gap-1.5">
            {/* Chat Bot Icon */}
            <button
              onClick={() => setShowChatBot(!showChatBot)}
              className="relative p-1.5 rounded-md transition-colors duration-200 hover:bg-gray-100"
              title={getTranslation('home.aiAssistant')}
            >
              <FiMessageCircle size={16} className="text-gray-600" />
            </button>

            {/* Notification Icon */}
            <button
              className="relative p-1.5 rounded-md transition-colors duration-200 hover:bg-gray-100"
              title={getTranslation('home.notification')}
            >
              <FiBell size={16} className="text-gray-600" />
              <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full"></span>
            </button>

            {/* User Menu */}
            <div className="relative">
              <button
                onClick={(e) => {
                  e.stopPropagation()
                  setShowUserMenu(!showUserMenu)
                }}
                className="flex items-center px-1.5 py-1 rounded-md transition-colors duration-200 hover:bg-gray-100"
              >
                <div className="w-7 h-7 rounded-full flex items-center justify-center text-white text-[11px] font-semibold bg-blue-500">
                  {getUserInitials()}
                </div>
              </button>
              
              {/* Dropdown Menu */}
              {showUserMenu && (
                <>
                  <div 
                    className="fixed inset-0 z-[45]" 
                    onClick={() => setShowUserMenu(false)}
                  />
                  
                  <div 
                    className="absolute right-0 mt-1.5 w-56 rounded-lg shadow-lg z-50 overflow-hidden border bg-white border-gray-200"
                    onClick={(e) => e.stopPropagation()}
                    style={{
                      animation: 'fadeIn 150ms ease-out'
                    }}
                  >
                    {/* User Info Section */}
                    <div className="px-2.5 py-2 border-b bg-gray-50 border-gray-200">
                      <div className="flex items-center gap-2">
                        <div className="w-7 h-7 rounded-full flex items-center justify-center text-white font-semibold text-[10px] bg-blue-500">
                          {getUserInitials()}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-xs font-bold truncate text-gray-900">
                            {user?.fullName || 'User Name'}
                          </p>
                          <div className="flex items-center gap-1.5">
                            <p className="text-[10px] truncate text-gray-600">
                              {user?.user_ID || 'user@example.com'}
                            </p>
                            <span className={`text-[10px] px-1.5 py-0.5 rounded-full font-medium ${
                              user?.is_Admin
                                ? 'bg-red-100 text-red-700'
                                : 'bg-blue-100 text-blue-700'
                            }`}>
                              {user?.is_Admin ? 'Admin' : 'User'}
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                    
                    {/* Menu Items */}
                    <div className="py-0.5">
                      {permissionsLoading ? (
                        <div className="px-2.5 py-1.5 text-[10px] text-center text-gray-500">
                          {getTranslation('home.loading')}
                        </div>
                      ) : systemMenuItems.length > 0 ? (
                        <>
                          {systemMenuItems.map((item: MenuItem) => (
                            <button
                              key={item.menu_ID}
                              onClick={() => handleMenuClick(item)}
                              className="w-full flex items-center gap-2 px-2.5 py-1.5 text-xs transition-colors duration-150 text-gray-700 hover:bg-gray-50"
                            >
                              <span className="text-gray-500">
                                {item.icon ? getIconComponent(item.icon) : <FiSettings size={13} />}
                              </span>
                              <span>{getMenuName(item)}</span>
                            </button>
                          ))}
                          <div className="h-px my-0.5 bg-gray-200" />
                        </>
                      ) : null}
                      
                      <button
                        onClick={handleLogout}
                        className="w-full flex items-center gap-2 px-2.5 py-1.5 text-xs font-medium transition-colors duration-150 text-red-600 hover:bg-red-50"
                      >
                        <FiLogOut size={13} />
                        <span>{t.home.logout}</span>
                      </button>
                    </div>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Chat Bot */}
      {showChatBot && <ChatBot onClose={() => setShowChatBot(false)} />}

      {/* Tab Bar */}
      {tabs.length > 0 && <TabBar />}

      {/* Main Content */}
      <div className="flex-1 overflow-hidden">
        <div className="h-full">
          {error && (
            <div className="m-4 p-4 rounded-lg animate-in fade-in-0 slide-in-from-top-2 duration-300 border bg-red-50 border-red-200 text-red-700">
              <div className="flex items-start gap-3">
                <div className="flex-shrink-0 w-5 h-5 rounded-full flex items-center justify-center mt-0.5 bg-red-100">
                  <span className="text-xs font-bold text-red-600">!</span>
                </div>
                <div className="flex-1">
                  <h3 className="font-semibold mb-1">{t.auth.logoutError}</h3>
                  <p className="text-sm">{error}</p>
                </div>
              </div>
            </div>
          )}

          {isHomePage && tabs.length === 0 ? (
            <div className="h-full flex items-center justify-center bg-white relative overflow-hidden">
              <div className="absolute inset-0">
                <svg className="absolute w-full h-full" xmlns="http://www.w3.org/2000/svg">
                  <defs>
                    <pattern id="grid" width="60" height="60" patternUnits="userSpaceOnUse">
                      <path d="M 60 0 L 0 0 0 60" fill="none" stroke="rgba(59, 130, 246, 0.15)" strokeWidth="2" strokeDasharray="4 4"/>
                    </pattern>
                  </defs>
                  <rect width="100%" height="100%" fill="url(#grid)" />
                </svg>
              </div>
              <div className="max-w-2xl w-full px-6 relative z-10" style={{ animation: 'slideUp 0.6s ease-out' }}>
                {/* Greeting */}
                <div className="text-center">
                  <p className="text-blue-600 text-lg font-medium mb-3">
                    {getCurrentTime()} - {currentTime.toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                  </p>
                  <h1 className="text-3xl font-bold mb-4 text-blue-600">
                    {user?.fullName || 'User'}
                  </h1>
                  <p className="text-gray-500 text-base max-w-md mx-auto leading-relaxed">
                    {getTranslation('home.welcomeMessage')} <span className="text-blue-600 font-medium">{getTranslation('home.systemName')}</span>
                  </p>
                </div>
              </div>
              {/* Version Info */}
              <div className="absolute bottom-2 right-4 text-xs text-gray-400">
                {APP_VERSION.fullText}
              </div>
            </div>
          ) : (
            <div className="h-full py-2 px-2">
              <Outlet />
            </div>
          )}
        </div>
      </div>
    </div>
  )
}