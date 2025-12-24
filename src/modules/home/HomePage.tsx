import { useState, useEffect } from 'react'
import { useNavigate, useLocation, Outlet } from 'react-router-dom'
import { useLanguage } from '@/shared/i18n/useLanguage'
import Sidebar from '@/modules/menu/Sidebar'
import { FiLogOut } from 'react-icons/fi'
import { type MenuItem } from '@/modules/menu/api'
import { useMenus } from '@/modules/menu/hooks'
import * as LucideIcons from 'lucide-react'
import { useTabStore } from './tab-store'
import TabBar from './TabBar'
import { useAuthStore } from '../auth/authStore'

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
  const location = useLocation()
  const { tabs } = useTabStore()
  const isHomePage = location.pathname === '/'
  const { data: menus = [] } = useMenus()

  useEffect(() => {
    if (isHomePage) {
      useTabStore.getState().clearTabs()
    }
  }, [isHomePage])

  const systemMenuItems = menus
    .filter((m: MenuItem) => m.parent_ID === 'HT' && m.is_Active)
    .sort((a, b) => a.sort_Order - b.sort_Order)

  const getMenuName = (menu: MenuItem) => language === 'en' ? menu.menu_Name_EN : menu.menu_Name

  const handleMenuClick = (item: MenuItem) => {
    setShowUserMenu(false)
    if (item.path) {
      const tabId = item.menu_ID
      const tabLabel = getMenuName(item)
      useTabStore.getState().addTab({
        id: tabId,
        label: tabLabel,
        path: item.path,
        component: item.menu_ID,
      })
      navigate(item.path)
    }
  }

  const handleHomeClick = () => {
    setShowUserMenu(false)
    useTabStore.getState().clearTabs()
    navigate('/')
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

  return (
    <div className="h-screen bg-white flex flex-col">
      {/* Header */}
      <header className="bg-white shadow-sm sticky top-0 z-50 border-b-2 border-gray-200">
        <div className="flex justify-between items-center pr-4 py-0.5">
          <Sidebar />
          
          {/* Notification & User Menu */}
          <div className="flex items-center gap-1">
            <div className="relative">
              <button
                onClick={() => setShowUserMenu(!showUserMenu)}
                className="group flex items-center gap-2 px-2 py-1.5 rounded-lg hover:bg-gray-100 transition-all duration-200 ease-in-out"
              >
                <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-blue-600 rounded-full flex items-center justify-center text-white text-sm font-semibold shadow-sm">
                  U
                </div>
              </button>
              
              {/* Dropdown Menu */}
              {showUserMenu && (
                <>
                  <div 
                    className="fixed inset-0 z-40" 
                    onClick={() => setShowUserMenu(false)}
                  />
                  
                  <div className="absolute right-0 mt-2 w-64 bg-white border border-gray-200 rounded-lg shadow-lg z-50 overflow-hidden">
                    {/* User Info Section */}
                    <div className="px-4 py-3 border-b border-gray-100 bg-gray-50">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-blue-600 rounded-full flex items-center justify-center text-white font-semibold">
                          {user?.user_ID?.charAt(0).toUpperCase() || 'U'}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium text-gray-900 truncate">{user?.fullName || 'User Name'}</p>
                          <p className="text-xs text-gray-500 truncate">{user?.user_ID || 'user@example.com'}</p>
                        </div>
                      </div>
                    </div>
                    
                    {/* Menu Items */}
                    <div className="py-1">
                      {systemMenuItems.length > 0 && (
                        <>
                          {systemMenuItems.map((item: MenuItem) => (
                            <button
                              key={item.menu_ID}
                              onClick={() => handleMenuClick(item)}
                              className="w-full flex items-center gap-3 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 transition-colors duration-150"
                            >
                              {item.icon && <span className="text-gray-500">{getIconComponent(item.icon)}</span>}
                              <span>{getMenuName(item)}</span>
                            </button>
                          ))}
                        </>
                      )}
                      
                      {systemMenuItems.length > 0 && <div className="my-1 h-px bg-gray-200"></div>}
                      
                      <button
                        onClick={handleLogout}
                        className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-red-600 hover:bg-red-50 transition-colors duration-150 group"
                      >
                        <FiLogOut size={16} />
                        <span className="font-medium">{t.home.logout}</span>
                      </button>
                    </div>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Tab Bar */}
      {tabs.length > 0 && <TabBar />}

      {/* Main Content */}
      <div className="flex-1 overflow-hidden">
        <div className={`h-full ${isHomePage && tabs.length === 0 ? '' : 'overflow-y-auto py-2 px-4'}`}>
          {error && (
            <div className="mb-4 p-4 bg-red-50 border border-red-200 text-red-700 rounded-lg animate-in fade-in-0 slide-in-from-top-2 duration-300">
              <div className="flex items-start gap-3">
                <div className="flex-shrink-0 w-5 h-5 rounded-full bg-red-100 flex items-center justify-center mt-0.5">
                  <span className="text-red-600 text-xs font-bold">!</span>
                </div>
                <div className="flex-1">
                  <h3 className="font-semibold mb-1">{t.auth.logoutError}</h3>
                  <p className="text-sm">{error}</p>
                </div>
              </div>
            </div>
          )}

          {isHomePage && tabs.length === 0 ? (
            <div className="h-full flex items-center justify-center">
              <div className="text-center">
                <h1 className="text-4xl font-bold text-gray-900 mb-4">
                  {t.home.welcome}
                </h1>
                <p className="text-lg text-gray-600">
                  Chào mừng bạn đến với hệ thống quản lý
                </p>
              </div>
            </div>
          ) : (
            <Outlet />
          )}
        </div>
      </div>
    </div>
  )
}
