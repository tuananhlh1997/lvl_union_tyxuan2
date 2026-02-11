import { useLanguage } from '@/shared/i18n/useLanguage'
import { type MenuItem } from './api'
import { useMenus } from './hooks'
import { useLocation, useNavigate } from 'react-router-dom'
// Tree-shake: import specific icons
import { FiChevronDown } from 'react-icons/fi'

import { FiLogOut } from 'react-icons/fi'
import { FiRefreshCw } from 'react-icons/fi'
import { DropdownMenuPortal } from '@/components/ui/dropdown-menu'
import { useSplitPanelStore } from '@/modules/home/split-panel-store'
import { useHistoryStore } from '@/modules/home/history-store'
import { clearAllPageSessionStorage } from '@/modules/home/clearSessionStorage'
import { useMemo, useCallback, useState, useRef, Fragment, useEffect, useTransition, memo } from 'react'
import type { ReactElement } from 'react'
import logoImage from '@/assets/images/lvllogo.png'
import cdLogoImage from '@/assets/images/cdlogo.jpg'
import { useAuthStore } from '@/modules/auth/authStore'
import {
  Database,
  GraduationCap,
  Globe,
  Award,
  Monitor,
  Languages,
  Flag,
  BadgeCheck,
  Heart,
  Briefcase,
  FileSignature,
  ScrollText,
  ClipboardList,
  Palmtree,
  CalendarOff,
  Star,
  Coins,
  AlertTriangle,
  Users,
  ClipboardCheck,
  ListChecks,
  CalendarCheck,
  FileSpreadsheet,
  Target,
  UserCheck,
  BarChart3,
  Scale,
  FileWarning,
  UserX,
  CalendarX,
  Building2,
  Stethoscope,
  Hospital,
  UserCog,
  UserPen,
  UserPlus,
  UserMinus,
  Handshake,
  UsersRound,
  Wallet,
  Gavel,
  HeartHandshake,
  UserRoundPlus,
  Settings,
  Moon,
  Ban,
  Trophy,
  FileBarChart,
  ClipboardPenLine,
  User,
  AppWindow,
  Shield,
  History,
  Server,
} from 'lucide-react'
import { useToast } from '@/components/ui/use-toast'
import { componentMap } from '@/modules/home/componentMap'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuSeparator,
} from '@/components/ui/dropdown-menu'

export default function Sidebar() {
  const { language, t } = useLanguage()
  const location = useLocation()
  const navigate = useNavigate()
  const { data: menus = [], isLoading: loading } = useMenus()
  const panels = useSplitPanelStore((state) => state.panels)
  const addItemToPanel = useSplitPanelStore((state) => state.addItemToPanel)
  const addToHistory = useHistoryStore((state) => state.addToHistory)
  const [openMenuId, setOpenMenuId] = useState<string | null>(null)
  const user = useAuthStore((s) => s.user)
  const logout = useAuthStore((s) => s.clearAuth)
  const systemType = useAuthStore((s) => s.systemType)
  const isAutoLogin = useAuthStore((s) => s.isAutoLogin)
  const setSystemType = useAuthStore((s) => s.setSystemType)
  const [showUserMenu, setShowUserMenu] = useState(false)
  const { toast } = useToast()

  // useTransition for non-blocking dropdown state updates - improves INP
  const [isPending, startTransition] = useTransition()

  const isProcessingRef = useRef(false)
  const handleMenuClickRef = useRef<((item: MenuItem) => void) | null>(null)

  const getMenuName = useCallback((menu: MenuItem) => {
    return language === 'en' ? (menu.menu_Name_EN || menu.menu_Name) : menu.menu_Name
  }, [language])

  const canViewMenu = useCallback((menuId: string, menu: MenuItem) => {
    return menu.can_View ?? true
  }, [])

  // Icon mapping for menu items - MEMOIZED to prevent recreating icons on every render
  const iconMap: Record<string, React.ReactNode> = useMemo(() => ({
    // Danh mục (DM)
    'DM': <Database className="w-4 h-4" />,
    'DM-HV': <GraduationCap className="w-4 h-4" />,
    'DM-QG': <Globe className="w-4 h-4" />,
    'DM-CC': <Award className="w-4 h-4" />,
    'DM-CCTH': <Monitor className="w-4 h-4" />,
    'DM-NN': <Languages className="w-4 h-4" />,
    'DM-DT': <Flag className="w-4 h-4" />,
    'DM-TDCM': <BadgeCheck className="w-4 h-4" />,
    'DM-TG': <Heart className="w-4 h-4" />,
    'DM-LCV': <Briefcase className="w-4 h-4" />,
    'DM-CVU': <Briefcase className="w-4 h-4" />,
    'DM-LHD': <FileSignature className="w-4 h-4" />,
    'DM-QD': <ScrollText className="w-4 h-4" />,
    'DM-CV': <ClipboardList className="w-4 h-4" />,
    'DM-LP': <Palmtree className="w-4 h-4" />,
    'DM-NCNL': <CalendarOff className="w-4 h-4" />,
    'DM-LBB': <Star className="w-4 h-4" />,
    'DM-BBCVU': <Coins className="w-4 h-4" />,
    'DM-LTNLD': <AlertTriangle className="w-4 h-4" />,
    'DM-TNLD': <AlertTriangle className="w-4 h-4" />,
    // Nhân sự (NS)
    'NS': <Users className="w-4 h-4" />,
    'NS-BB': <ClipboardCheck className="w-4 h-4" />,
    'NS-BB-DSBB': <ListChecks className="w-4 h-4" />,
    'NS-BB-DSBBNAM': <CalendarCheck className="w-4 h-4" />,
    'NS-BB-BBT': <FileSpreadsheet className="w-4 h-4" />,
    'NS-BB-DGTC': <Target className="w-4 h-4" />,
    'NS-BB-BBCN': <UserCheck className="w-4 h-4" />,
    'NS-BB-TKBB': <BarChart3 className="w-4 h-4" />,
    'NS-KL': <Scale className="w-4 h-4" />,
    'NS-KL-NNKL': <FileWarning className="w-4 h-4" />,
    'NS-KL-BTKKL': <UserX className="w-4 h-4" />,
    'NS-KLLD-BTKKL': <UserX className="w-4 h-4" />,
    'NS-KL-TKNPTT': <CalendarX className="w-4 h-4" />,
    'NS-CNNX': <Building2 className="w-4 h-4" />,
    'NS-DKKCB': <Stethoscope className="w-4 h-4" />,
    'NS-DKKCB-MP': <Hospital className="w-4 h-4" />,
    'NS-NS': <UserCog className="w-4 h-4" />,
    'NS-NS-CNHSNS': <UserPen className="w-4 h-4" />,
    'NS-NS-TD': <UserPlus className="w-4 h-4" />,
    'NS-NS-DSD': <UserMinus className="w-4 h-4" />,
    // Công đoàn (CD)
    'CD': <Handshake className="w-4 h-4" />,
    'CD-CNHS': <UsersRound className="w-4 h-4" />,
    'CD-LDSDP': <Wallet className="w-4 h-4" />,
    'CD-KLDV': <Gavel className="w-4 h-4" />,
    'CD-CLDV': <HeartHandshake className="w-4 h-4" />,
    'CD-KNDV': <UserRoundPlus className="w-4 h-4" />,
    // Chức năng (CN)
    'CN': <Settings className="w-4 h-4" />,
    'CN-CDVHG': <Award className="w-4 h-4" />,
    'CN-CLDV': <Heart className="w-4 h-4" />,
    'CN-CNHS': <ClipboardPenLine className="w-4 h-4" />,
    'CN-HTTT': <Moon className="w-4 h-4" />,
    'CN-KLDV': <Ban className="w-4 h-4" />,
    'CN-KNDV': <UserPlus className="w-4 h-4" />,
    'CN-KT': <Trophy className="w-4 h-4" />,
    'CN-LDSDP': <ClipboardList className="w-4 h-4" />,
    // Thống kê (TK)
    'TK': <BarChart3 className="w-4 h-4" />,
    'TK-BCHDCD': <FileBarChart className="w-4 h-4" />,
    'TK-BCHTNK': <UserCog className="w-4 h-4" />,
    'TK-DSDV': <UserCheck className="w-4 h-4" />,
    'TK-MQHHNCC': <HeartHandshake className="w-4 h-4" />,
    // Hệ thống (HT)
    'HT': <Settings className="w-4 h-4" />,
    'HT-ND': <User className="w-4 h-4" />,
    'HT-CT': <AppWindow className="w-4 h-4" />,
    'HT-PQ': <Shield className="w-4 h-4" />,
    'HT-LOG': <History className="w-4 h-4" />,
    // Báo cáo
    'BC-TKTS-TCCND6T': <Users className="w-4 h-4" />,
  }), [])

  const getMenuIcon = useCallback((menuId: string) => {
    return iconMap[menuId] || null
  }, [iconMap])

  const rootMenus = useMemo(() => {
    return menus.filter((m) => {
      return (
        m.menu_Level === 1 &&
        (m.is_Active !== false) &&
        m.menu_ID !== 'HT' &&
        canViewMenu(m.menu_ID, m)
      )
    }).sort((a, b) => a.sort_Order - b.sort_Order)
  }, [menus, canViewMenu])

  const getChildren = useCallback((menu: MenuItem) => {
    return (menu.children || [])
      .filter(m => m.is_Active !== false && canViewMenu(m.menu_ID, m))
      .sort((a, b) => a.sort_Order - b.sort_Order)
  }, [canViewMenu])

  const isActive = (path: string) => {
    return location.pathname === path
  }

  const isCDRoute = location.pathname.startsWith('/CD')

  const handleHomeClick = () => {
    useSplitPanelStore.getState().clearAll()
    clearAllPageSessionStorage()
    navigate(isCDRoute ? '/CD' : '/', { replace: true })
  }

  const getUserInitials = () => {
    const name = user?.fullName || user?.user_ID || 'User'
    const parts = name.split(' ')
    if (parts.length >= 2) {
      return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase()
    }
    return name.substring(0, 2).toUpperCase()
  }

  const handleLogout = async () => {
    // Clear session marker so next browser session redirects to home
    sessionStorage.removeItem('hr_session_active')

    // Clear UI state (tabs) and search filters to prevent stale data on re-login
    useSplitPanelStore.getState().clearAll()
    clearAllPageSessionStorage()

    await logout()
    const loginPath = isCDRoute ? '/CD/login' : '/login'
    navigate(loginPath)
  }

  const handleSwitchSystem = () => {
    const newSystemType = systemType === 'HR' ? 'CD' : 'HR'
    setSystemType(newSystemType)
    useSplitPanelStore.getState().clearAll()
    clearAllPageSessionStorage()
    navigate(newSystemType === 'CD' ? '/CD' : '/home')
  }

  const handleShowServerInfo = async () => {
    try {
      const response = await fetch('/api/server-info')
      const data = await response.json()
      if (data.success) {
        toast({
          title: '🖥️ Thông tin Server',
          description: `Backend: ${data.data.backendUrl} | Env: ${data.data.environment} | Port: ${data.data.serverPort}`,
          duration: 10000,
        })
      }
    } catch (error) {
      toast({
        title: 'Lỗi',
        description: 'Không thể lấy thông tin server',
        variant: 'destructive',
      })
    }
  }

  const systemMenuItems = useMemo(() => {
    const htMenu = menus.find(m => m.menu_ID === 'HT')
    const items = menus.filter((m: MenuItem) => m.parent_ID === 'HT' && m.is_Active !== false && canViewMenu(m.menu_ID, m))
      .sort((a, b) => a.sort_Order - b.sort_Order)

    if (items.length === 0 && htMenu?.children) {
      return htMenu.children
        .filter((m: MenuItem) => m.is_Active !== false && canViewMenu(m.menu_ID, m))
        .sort((a: MenuItem, b: MenuItem) => a.sort_Order - b.sort_Order)
    }

    return items
  }, [menus, canViewMenu])

  const handleMenuClick = useCallback((item: MenuItem) => {
    if (isProcessingRef.current) return

    isProcessingRef.current = true

    if (item.path) {
      const firstPanel = panels[0]
      const componentId = item.component || (componentMap[item.menu_ID] ? item.menu_ID : item.menu_ID)
      const fullPath = isCDRoute ? `/CD${item.path}` : item.path
      const pageItem = {
        id: item.menu_ID,
        label: language === 'en' ? (item.menu_Name_EN || item.menu_Name) : item.menu_Name,
        path: fullPath,
        component: componentId,
      }

      const added = addItemToPanel(firstPanel.id, pageItem)
      if (!added) {
        toast({
          title: 'Đã đạt giới hạn',
          description: 'Bạn chỉ có thể mở tối đa 5 tab cùng lúc. Vui lòng đóng tab khác trước khi mở tab mới.',
          variant: 'destructive',
        })
        isProcessingRef.current = false
        return
      }

      addToHistory(pageItem)
      setOpenMenuId(null)  // Close menu immediately before navigation
      navigate(fullPath)

      setTimeout(() => {
        isProcessingRef.current = false
      }, 300)
    } else {
      isProcessingRef.current = false
    }
  }, [isCDRoute, panels, addItemToPanel, addToHistory, navigate, language, toast, startTransition])

  useEffect(() => {
    handleMenuClickRef.current = handleMenuClick
  }, [handleMenuClick])

  const renderMenuItems = useCallback((menu: MenuItem): ReactElement[] => {
    const children = getChildren(menu)

    return children.flatMap((child, index) => {
      const grandchildren = getChildren(child)
      const hasGrandchildren = grandchildren.length > 0
      const result: ReactElement[] = []

      if (hasGrandchildren) {
        result.push(
          <DropdownMenuSub key={child.menu_ID}>
            <DropdownMenuSubTrigger className={`cursor-pointer flex items-center justify-between w-full px-2.5 py-1.5 rounded-md text-[13px] font-medium transition-colors duration-150 ${isCDRoute
              ? 'text-gray-700 hover:text-red-600 hover:bg-red-50 data-[state=open]:bg-red-50 data-[state=open]:text-red-600'
              : 'text-gray-700 hover:text-blue-600 hover:bg-blue-50 data-[state=open]:bg-blue-50 data-[state=open]:text-blue-600'}`}>
              <span className="flex items-center gap-2">
                {getMenuIcon(child.menu_ID)}
                {getMenuName(child)}
              </span>
            </DropdownMenuSubTrigger>
            <DropdownMenuPortal>
              <DropdownMenuSubContent className={`min-w-[200px] bg-white border rounded-lg shadow-xl p-1 ${isCDRoute
                ? 'border-red-100'
                : 'border-blue-100'}`}>
                {renderMenuItems(child)}
              </DropdownMenuSubContent>
            </DropdownMenuPortal>
          </DropdownMenuSub>
        )
      } else if (child.path) {
        result.push(
          <DropdownMenuItem
            key={child.menu_ID}
            onClick={(e) => {
              e.preventDefault()
              handleMenuClickRef.current?.(child)
            }}
            className={`cursor-pointer flex items-center gap-2 w-full px-2.5 py-1.5 rounded-md transition-colors duration-150 text-[13px] font-medium ${isCDRoute
              ? 'text-gray-700 hover:text-red-600 hover:bg-red-50 focus:bg-red-50 focus:text-red-600'
              : 'text-gray-700 hover:text-blue-600 hover:bg-blue-50 focus:bg-blue-50 focus:text-blue-600'
              }`}
          >
            {getMenuIcon(child.menu_ID)}
            {getMenuName(child)}
          </DropdownMenuItem>
        )
      } else {
        result.push(
          <DropdownMenuItem
            key={child.menu_ID}
            disabled
            className="px-2.5 py-1.5 text-[13px] font-medium text-gray-400 rounded-md flex items-center gap-2"
          >
            {getMenuIcon(child.menu_ID)}
            {getMenuName(child)}
          </DropdownMenuItem>
        )
      }

      if (index < children.length - 1) {
        result.push(
          <DropdownMenuSeparator key={`separator-${child.menu_ID}`} className="my-0.5 bg-gray-200" />
        )
      }

      return result
    })
  }, [getChildren, getMenuName, getMenuIcon, isCDRoute])

  // Loading skeleton for menu items only
  const MenuSkeleton = () => (
    <div className="flex items-center gap-1">
      <div className="h-6 w-16 rounded-md animate-pulse bg-gray-200/50"></div>
      <div className="h-6 w-20 rounded-md animate-pulse bg-gray-200/50"></div>
      <div className="h-6 w-14 rounded-md animate-pulse bg-gray-200/50"></div>
    </div>
  )

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 h-12 overflow-hidden">
      {/* Enhanced wave background */}
      <div className="absolute inset-0">
        <svg className="absolute inset-0 w-full h-full" preserveAspectRatio="none" viewBox="0 0 1000 48">
          <defs>
            {/* Multiple wave clip paths for layered effect */}
            <clipPath id="wave1">
              <path d="M0,0 L450,0 Q500,0 530,12 Q560,24 590,36 Q620,48 700,48 L1000,48 L1000,0 Z" />
            </clipPath>
            <clipPath id="wave2">
              <path d="M0,0 L420,0 Q470,0 500,10 Q530,20 560,32 Q590,44 680,48 L1000,48 L1000,0 Z" />
            </clipPath>
            <clipPath id="wave3">
              <path d="M0,0 L390,0 Q440,0 470,8 Q500,16 530,28 Q560,40 660,48 L1000,48 L1000,0 Z" />
            </clipPath>
            <clipPath id="wave4">
              <path d="M0,0 L360,0 Q410,0 440,6 Q470,12 500,22 Q530,32 640,48 L1000,48 L1000,0 Z" />
            </clipPath>
            <clipPath id="wave5">
              <path d="M0,0 L330,0 Q380,0 410,4 Q440,8 470,16 Q500,24 620,48 L1000,48 L1000,0 Z" />
            </clipPath>

            {/* Main gradient with more color stops */}
            <linearGradient id="mainGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor={isCDRoute ? '#ef4444' : '#3b82f6'} />
              <stop offset="50%" stopColor={isCDRoute ? '#dc2626' : '#2563eb'} />
              <stop offset="100%" stopColor={isCDRoute ? '#b91c1c' : '#1d4ed8'} />
            </linearGradient>

            {/* Layer gradients with varying opacity */}
            <linearGradient id="layerGrad1" x1="30%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor={isCDRoute ? '#fca5a5' : '#93c5fd'} stopOpacity="0.25" />
              <stop offset="100%" stopColor={isCDRoute ? '#f87171' : '#60a5fa'} stopOpacity="0.5" />
            </linearGradient>
            <linearGradient id="layerGrad2" x1="20%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor={isCDRoute ? '#fecaca' : '#bfdbfe'} stopOpacity="0.2" />
              <stop offset="100%" stopColor={isCDRoute ? '#fca5a5' : '#93c5fd'} stopOpacity="0.35" />
            </linearGradient>
            <linearGradient id="layerGrad3" x1="10%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor={isCDRoute ? '#fee2e2' : '#dbeafe'} stopOpacity="0.15" />
              <stop offset="100%" stopColor={isCDRoute ? '#fecaca' : '#bfdbfe'} stopOpacity="0.25" />
            </linearGradient>
            <linearGradient id="layerGrad4" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor={isCDRoute ? '#fef2f2' : '#eff6ff'} stopOpacity="0.1" />
              <stop offset="100%" stopColor={isCDRoute ? '#fee2e2' : '#dbeafe'} stopOpacity="0.15" />
            </linearGradient>

            {/* Shimmer effect */}
            <linearGradient id="shimmer" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="white" stopOpacity="0" />
              <stop offset="35%" stopColor="white" stopOpacity="0" />
              <stop offset="50%" stopColor="white" stopOpacity="0.15" />
              <stop offset="65%" stopColor="white" stopOpacity="0" />
              <stop offset="100%" stopColor="white" stopOpacity="0" />
            </linearGradient>

            {/* Glow filter */}
            <filter id="glow" x="-50%" y="-50%" width="200%" height="200%">
              <feGaussianBlur stdDeviation="2" result="coloredBlur" />
              <feMerge>
                <feMergeNode in="coloredBlur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          {/* White background */}
          <rect x="0" y="0" width="1000" height="48" fill="white" />

          {/* Wave layers from back to front */}
          <rect x="0" y="0" width="1000" height="48" fill="url(#layerGrad4)" clipPath="url(#wave5)" />
          <rect x="0" y="0" width="1000" height="48" fill="url(#layerGrad3)" clipPath="url(#wave4)" />
          <rect x="0" y="0" width="1000" height="48" fill="url(#layerGrad2)" clipPath="url(#wave3)" />
          <rect x="0" y="0" width="1000" height="48" fill="url(#layerGrad1)" clipPath="url(#wave2)" />
          <rect x="0" y="0" width="1000" height="48" fill="url(#mainGrad)" clipPath="url(#wave1)" />

          {/* Shimmer overlay */}
          <rect x="0" y="0" width="1000" height="48" fill="url(#shimmer)" clipPath="url(#wave1)" />

          {/* Decorative curved ribbon lines */}
          <path
            d="M450,0 Q500,0 530,12 Q560,24 590,36 Q620,48 700,48"
            fill="none"
            stroke="white"
            strokeWidth="2"
            strokeOpacity="0.4"
          />
          <path
            d="M420,0 Q470,0 500,10 Q530,20 560,32 Q590,44 680,48"
            fill="none"
            stroke="white"
            strokeWidth="1"
            strokeOpacity="0.25"
          />
          <path
            d="M390,0 Q440,0 470,8 Q500,16 530,28 Q560,40 660,48"
            fill="none"
            stroke="white"
            strokeWidth="0.5"
            strokeOpacity="0.15"
          />

          {/* Floating particle dots with glow */}
          <g filter="url(#glow)">
            <circle cx="480" cy="6" r="3" fill="white" fillOpacity="0.5" />
            <circle cx="520" cy="14" r="2.5" fill="white" fillOpacity="0.4" />
            <circle cx="560" cy="24" r="2" fill="white" fillOpacity="0.35" />
            <circle cx="600" cy="34" r="1.5" fill="white" fillOpacity="0.3" />
            <circle cx="650" cy="42" r="1" fill="white" fillOpacity="0.25" />
          </g>

          {/* Small decorative dots */}
          <circle cx="500" cy="10" r="1" fill="white" fillOpacity="0.2" />
          <circle cx="540" cy="18" r="1" fill="white" fillOpacity="0.2" />
          <circle cx="580" cy="28" r="1" fill="white" fillOpacity="0.2" />
          <circle cx="620" cy="38" r="1" fill="white" fillOpacity="0.2" />
          <circle cx="670" cy="46" r="1" fill="white" fillOpacity="0.15" />
        </svg>

        {/* Gradient border at bottom */}
        <div className={`absolute bottom-0 left-0 right-0 h-[1px] bg-gradient-to-r ${isCDRoute
          ? 'from-gray-200 via-red-200 to-red-500'
          : 'from-gray-200 via-blue-200 to-blue-500'}`} />
      </div>
      <div className="relative h-full px-4 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <button
            onClick={handleHomeClick}
            className="flex items-center gap-2 transition-opacity duration-200 hover:opacity-90"
          >
            <img src={isCDRoute ? cdLogoImage : logoImage} alt="Logo" className="h-8 w-auto object-contain" />
            <div className="flex flex-col items-start">
              <span className={`text-xl font-extrabold leading-none tracking-tight ${isCDRoute
                ? 'text-red-600'
                : 'text-blue-600'
                }`}>LVL</span>
              <span className={`text-[9px] font-semibold tracking-wider mt-0.5 ${isCDRoute
                ? 'text-red-400'
                : 'text-blue-400'
                }`}>{isCDRoute ? 'UNION SYSTEM' : 'HR SYSTEM'}</span>
            </div>
          </button>

          <div className={`h-6 w-px ${isCDRoute
            ? 'bg-red-200'
            : 'bg-blue-200'}`}></div>

          <div className="flex items-center">
            {loading ? <MenuSkeleton /> : rootMenus.map((menu, index) => {
              const children = getChildren(menu)
              const hasChildren = children.length > 0

              if (menu.path && !hasChildren) {
                return (
                  <div key={menu.menu_ID} className="flex items-center">
                    {index > 0 && <div className="h-4 w-px bg-gray-300"></div>}
                    <button
                      onClick={() => handleMenuClickRef.current?.(menu)}
                      className={`relative px-3 py-2 text-sm font-semibold uppercase tracking-wide transition-colors duration-150 flex items-center gap-1.5
                        ${isActive(menu.path)
                          ? isCDRoute
                            ? 'text-red-600'
                            : 'text-blue-600'
                          : 'text-gray-600 hover:text-gray-900'
                        }`}
                    >
                      {getMenuIcon(menu.menu_ID)}
                      {getMenuName(menu)}
                      {isActive(menu.path) && (
                        <span className={`absolute bottom-0 left-0 right-0 h-[2px] ${isCDRoute
                          ? 'bg-red-500'
                          : 'bg-blue-500'
                          }`}></span>
                      )}
                    </button>
                  </div>
                )
              }

              if (hasChildren) {
                return (
                  <div key={menu.menu_ID} className="flex items-center">
                    {index > 0 && <div className="h-4 w-px bg-gray-300"></div>}
                    <DropdownMenu
                      modal={false}
                      open={openMenuId === menu.menu_ID}
                      onOpenChange={(open) => {
                        if (!open) {
                          startTransition(() => setOpenMenuId(null))
                        }
                      }}
                    >
                      <DropdownMenuTrigger asChild>
                        <button
                          onClick={() => startTransition(() => setOpenMenuId(openMenuId === menu.menu_ID ? null : menu.menu_ID))}
                          className={`group relative px-3 py-2 text-sm font-semibold uppercase tracking-wide flex items-center gap-1.5 transition-colors duration-150 outline-none
                            ${openMenuId === menu.menu_ID
                              ? isCDRoute ? 'text-red-600' : 'text-blue-600'
                              : 'text-gray-600 hover:text-gray-900'
                            }`}
                        >
                          {getMenuIcon(menu.menu_ID)}
                          {getMenuName(menu)}
                          <FiChevronDown
                            size={14}
                            className={`transition-transform duration-200 ${openMenuId === menu.menu_ID ? 'rotate-180' : ''}`}
                          />
                          {openMenuId === menu.menu_ID && (
                            <span className={`absolute bottom-0 left-0 right-0 h-[2px] ${isCDRoute
                              ? 'bg-red-500'
                              : 'bg-blue-500'
                              }`}></span>
                          )}
                        </button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent
                        align="start"
                        className="w-[280px] bg-white border border-gray-200 rounded-md shadow-lg py-1"
                        sideOffset={0}
                      >
                        {renderMenuItems(menu)}
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                )
              }

              return (
                <div key={menu.menu_ID} className="flex items-center">
                  {index > 0 && <div className="h-4 w-px bg-gray-300"></div>}
                  <button
                    className="px-3 py-2 text-sm font-semibold uppercase tracking-wide text-gray-600 hover:text-gray-900 transition-colors duration-150 flex items-center gap-1.5"
                  >
                    {getMenuIcon(menu.menu_ID)}
                    {getMenuName(menu)}
                  </button>
                </div>
              )
            })}
          </div>
        </div>

        <div className="flex items-center gap-2">
          {user?.is_Admin && !isAutoLogin && (
            <button
              onClick={handleSwitchSystem}
              className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-bold transition-all duration-300 hover:scale-105 backdrop-blur-sm ${isCDRoute
                ? 'bg-white/20 hover:bg-white/30 text-white border border-white/30 shadow-sm shadow-red-900/20'
                : 'bg-white/20 hover:bg-white/30 text-white border border-white/30 shadow-sm shadow-blue-900/20'}`}
              title={`Chuyển sang hệ thống ${systemType === 'HR' ? 'CD' : 'HR'}`}
            >
              <FiRefreshCw size={12} className="transition-transform duration-500 hover:rotate-180" />
              <span>{systemType === 'HR' ? 'CD' : 'HR'}</span>
            </button>
          )}
          <DropdownMenu open={showUserMenu} onOpenChange={setShowUserMenu}>
            <DropdownMenuTrigger className={`flex items-center gap-2 px-2 py-1 rounded-lg outline-none transition-colors duration-200 ${isCDRoute
              ? 'hover:bg-white/15'
              : 'hover:bg-white/15'}`}>
              <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-semibold bg-white shadow-sm ${isCDRoute
                ? 'text-red-600'
                : 'text-blue-600'}`}>
                {getUserInitials()}
              </div>
              <div className="flex flex-col items-start">
                <p className="text-[12px] font-semibold text-white leading-tight">
                  {user?.fullName || 'User Name'}
                </p>
                <span className={`text-[9px] px-1 py-px rounded font-medium ${user?.is_Admin
                  ? 'bg-yellow-400 text-yellow-900'
                  : 'bg-white/20 text-white'
                  }`}>
                  {user?.is_Admin ? 'Admin' : 'User'}
                </span>
              </div>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className={`w-[200px] bg-white border rounded-lg shadow-xl ${isCDRoute
              ? 'border-red-100'
              : 'border-blue-100'}`}>
              <div className="p-1">
                {user?.is_Admin && !isCDRoute && (
                  <>
                    <DropdownMenuItem
                      onSelect={() => {
                        const auditLogItem = {
                          id: 'HT-LOG',
                          label: 'Lịch sử thao tác',
                          path: '/system/audit-log',
                          component: 'HT-LOG',
                        }
                        const firstPanel = panels[0]
                        const added = addItemToPanel(firstPanel.id, auditLogItem)
                        if (added) {
                          addToHistory(auditLogItem)
                          navigate('/system/audit-log')
                        }
                      }}
                      className={`cursor-pointer flex items-center gap-2 px-2.5 py-1.5 text-[13px] font-medium rounded-md transition-colors duration-150 ${isCDRoute
                        ? 'hover:bg-red-50 hover:text-red-600'
                        : 'hover:bg-blue-50 hover:text-blue-600'}`}
                    >
                      <span>Lịch sử thao tác</span>
                    </DropdownMenuItem>
                    <DropdownMenuSeparator className="my-0.5 bg-gray-200" />
                    <DropdownMenuItem
                      onSelect={() => {
                        const versionItem = {
                          id: 'HT-VERSION',
                          label: 'Quản lý Phiên bản',
                          path: '/system/version',
                          component: 'HT-VERSION',
                        }
                        const firstPanel = panels[0]
                        const added = addItemToPanel(firstPanel.id, versionItem)
                        if (added) {
                          addToHistory(versionItem)
                          navigate('/system/version')
                        }
                      }}
                      className={`cursor-pointer flex items-center gap-2 px-2.5 py-1.5 text-[13px] font-medium rounded-md transition-colors duration-150 ${isCDRoute
                        ? 'hover:bg-red-50 hover:text-red-600'
                        : 'hover:bg-blue-50 hover:text-blue-600'}`}
                    >
                      <span>Quản lý Phiên bản</span>
                    </DropdownMenuItem>
                    <DropdownMenuSeparator className="my-0.5 bg-gray-200" />
                    <DropdownMenuItem
                      onSelect={handleShowServerInfo}
                      className={`cursor-pointer flex items-center gap-2 px-2.5 py-1.5 text-[13px] font-medium rounded-md transition-colors duration-150 ${isCDRoute
                        ? 'hover:bg-red-50 hover:text-red-600'
                        : 'hover:bg-blue-50 hover:text-blue-600'}`}
                    >
                      <Server size={13} />
                      <span>Thông tin Server</span>
                    </DropdownMenuItem>
                    <DropdownMenuSeparator className="my-0.5 bg-gray-200" />
                  </>
                )}
                {systemMenuItems.length > 0 && (
                  <>
                    {systemMenuItems.map((item: MenuItem, index: number) => (
                      <Fragment key={item.menu_ID}>
                        <DropdownMenuItem
                          onSelect={() => handleMenuClickRef.current?.(item)}
                          className={`cursor-pointer flex items-center gap-2 px-2.5 py-1.5 text-[13px] font-medium rounded-md transition-colors duration-150 ${isCDRoute
                            ? 'hover:bg-red-50 hover:text-red-600'
                            : 'hover:bg-blue-50 hover:text-blue-600'}`}
                        >
                          <span>{getMenuName(item)}</span>
                        </DropdownMenuItem>
                        {index < systemMenuItems.length - 1 && (
                          <DropdownMenuSeparator className="my-0.5 bg-gray-200" />
                        )}
                      </Fragment>
                    ))}
                    <DropdownMenuSeparator className="my-0.5 bg-gray-200" />
                  </>
                )}
                <DropdownMenuItem
                  onSelect={handleLogout}
                  className="cursor-pointer flex items-center gap-2 px-2.5 py-1.5 text-[13px] font-medium text-red-600 rounded-md transition-colors duration-150 hover:bg-red-50"
                >
                  <FiLogOut size={13} />
                  <span>{t?.home?.logout || 'Logout'}</span>
                </DropdownMenuItem>
              </div>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    </nav>
  )
}