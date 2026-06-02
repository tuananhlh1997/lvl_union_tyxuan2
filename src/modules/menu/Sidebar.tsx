import React, { useMemo, useCallback, useState, useRef } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { Menu, Dropdown, Button, Avatar, Space, Typography, Tooltip, App } from 'antd'
import type { MenuProps } from 'antd'
import { useLanguage } from '@/shared/i18n/useLanguage'
import { useMenus, type MenuItem } from './api'
import { useSplitPanelStore } from '@/modules/home/split-panel-store'
import { useHistoryStore } from '@/modules/home/history-store'
import { useAuthStore } from '@/modules/auth/authStore'
import cdLogoImage from '@/assets/images/cdlogo.jpg'
import {
  LogoutOutlined,
  UserOutlined,
  GlobalOutlined,
  HistoryOutlined,
  DatabaseOutlined,
  SafetyCertificateOutlined,
  TeamOutlined,
  WalletOutlined,
  AuditOutlined,
  DashboardOutlined,
  DownOutlined,
  MenuFoldOutlined
} from '@ant-design/icons'

const { Text } = Typography

export default function Sidebar() {
  const { language, t, changeLanguage } = useLanguage()
  const { message } = App.useApp()
  const location = useLocation()
  const navigate = useNavigate()
  const { data: menus = [] } = useMenus()
  const panels = useSplitPanelStore((state) => state.panels)
  const addItemToPanel = useSplitPanelStore((state) => state.addItemToPanel)
  const addToHistory = useHistoryStore((state) => state.addToHistory)
  const user = useAuthStore((s) => s.user)
  const logout = useAuthStore((s) => s.clearAuth)

  const [openMenuId, setOpenMenuId] = useState<string | null>(null)
  const isProcessingRef = useRef(false)

  const getMenuName = useCallback((menu: MenuItem) => {
    return language === 'en' ? (menu.menuNameEn || menu.menuName) : menu.menuName
  }, [language])

  const iconMap: Record<string, React.ReactNode> = useMemo(() => ({
    'DM': <DatabaseOutlined style={{ fontSize: '16px' }} />,
    'NS': <TeamOutlined style={{ fontSize: '16px' }} />,
    'CD': <AuditOutlined style={{ fontSize: '16px' }} />,
    'CN': <MenuFoldOutlined style={{ fontSize: '16px' }} />,
    'TK': <DashboardOutlined style={{ fontSize: '16px' }} />,
    'HT': <SafetyCertificateOutlined style={{ fontSize: '16px' }} />,
    'HT-LOG': <HistoryOutlined style={{ fontSize: '16px' }} />,
  }), [])

  const handleMenuClick = useCallback((item: MenuItem) => {
    if (isProcessingRef.current) return
    isProcessingRef.current = true

    if (item.path) {
      const firstPanel = panels[0]
      const componentId = item.component || item.menuId
      const pageItem = {
        id: item.menuId,
        label: getMenuName(item),
        path: item.path,
        component: componentId,
      }

      const added = addItemToPanel(firstPanel.id, pageItem)
      if (!added) {
        message.warning('Bạn chỉ có thể mở tối đa 5 tab cùng lúc.')
        isProcessingRef.current = false
        return
      }

      addToHistory(pageItem)
      navigate(item.path)

      setTimeout(() => {
        isProcessingRef.current = false
      }, 300)
    } else {
      isProcessingRef.current = false
    }
  }, [panels, addItemToPanel, addToHistory, navigate, getMenuName, message])

  const mapMenuToAntd = useCallback((menuItems: MenuItem[]): MenuProps['items'] => {
    return menuItems
      .filter(m => m.isActive !== false && (m.menuLevel > 1 || m.menuId !== 'HT'))
      .sort((a, b) => a.sortOrder - b.sortOrder)
      .map(item => {
        const children = item.children || []
        const hasChildren = children.length > 0

        return {
          key: item.menuId,
          icon: iconMap[item.menuId] || null,
          label: getMenuName(item),
          children: hasChildren ? mapMenuToAntd(children) : undefined,
          onClick: !hasChildren ? () => handleMenuClick(item) : undefined,
        }
      })
  }, [getMenuName, handleMenuClick, iconMap])

  const rootMenus = useMemo(() => {
    const items = menus.filter(m => m.menuLevel === 1 && m.isActive !== false && m.menuId !== 'HT')
    return mapMenuToAntd(items)
  }, [menus, mapMenuToAntd])

  const handleLogout = async () => {
    sessionStorage.removeItem('hr_session_active')
    useSplitPanelStore.getState().clearAll()
    await logout()
    navigate('/login')
  }

  const userMenuItems: MenuProps['items'] = [
    {
      key: 'lang-vi',
      label: 'Tiếng Việt',
      icon: <GlobalOutlined />,
      onClick: () => changeLanguage('vi'),
      disabled: language === 'vi',
    },
    {
      key: 'lang-en',
      label: 'English',
      icon: <GlobalOutlined />,
      onClick: () => changeLanguage('en'),
      disabled: language === 'en',
    },
    { type: 'divider' },
    {
      key: 'logout',
      label: t?.home?.logout || 'Đăng xuất',
      icon: <LogoutOutlined />,
      danger: true,
      onClick: handleLogout,
    },
  ]

  return (
    <header className="fixed top-0 left-0 right-0 z-50 h-16 bg-white border-b border-gray-200 shadow-sm">
      <div className="h-full px-6 flex items-center justify-between gap-6">
        
        {/* Logo Section */}
        <button 
          onClick={() => navigate('/CD')} 
          className="flex items-center gap-3 hover:opacity-80 transition-opacity shrink-0"
        >
          <div className="relative">
            <img src={cdLogoImage} alt="Logo" className="h-10 w-10 object-contain rounded-lg" />
            <div className="absolute inset-0 bg-gradient-to-br from-blue-400 to-cyan-500 rounded-lg opacity-0 hover:opacity-10 transition-opacity"></div>
          </div>
          <div className="flex flex-col items-start leading-tight">
            <span className="text-lg font-bold text-gray-900">HRM</span>
            <span className="text-[10px] font-semibold text-blue-600 uppercase tracking-wider">Công Đoàn</span>
          </div>
        </button>

        {/* Divider */}
        <div className="h-8 w-px bg-gradient-to-b from-transparent via-gray-300 to-transparent"></div>

        {/* Main Navigation Menu */}
        <div className="flex-1 flex items-center">
          <Menu
            mode="horizontal"
            selectedKeys={[location.pathname]}
            items={rootMenus}
            className="border-none bg-transparent h-16 leading-[64px] flex-1"
            style={{
              fontSize: '13px',
              fontWeight: '500',
              letterSpacing: '0.3px'
            }}
            theme="light"
          />
        </div>

        {/* Right Section - User & Actions */}
        <Space size={8} className="shrink-0">
          <Dropdown menu={{ items: userMenuItems }} placement="bottomRight" arrow>
            <Button 
              type="text" 
              className="h-10 px-3 hover:bg-gray-100 flex items-center gap-2 rounded-lg transition-colors"
            >
              <Avatar 
                size="small" 
                style={{ backgroundColor: '#0369a1', color: '#fff' }} 
                icon={<UserOutlined />} 
              />
              <div className="hidden sm:flex flex-col items-start text-left">
                <Text strong className="text-gray-900 text-[12px] leading-tight max-w-[120px] truncate">
                  {user?.fullName}
                </Text>
                <Text className="text-gray-500 text-[10px]">
                  {user?.isAdmin ? t.home.admin : t.home.user}
                </Text>
              </div>
              <DownOutlined className="text-gray-600 text-[10px]" />
            </Button>
          </Dropdown>
        </Space>

      </div>
    </header>
  )
}