import { useLanguage } from '@/shared/i18n/useLanguage'
import { type MenuItem } from './api'
import { useMenus, useRolePermissions } from './hooks'
import { Link, useLocation } from 'react-router-dom'
import { FiHome, FiChevronDown } from 'react-icons/fi'
import * as LucideIcons from 'lucide-react'
import { DropdownMenuPortal } from '@/components/ui/dropdown-menu'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger, 
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
} from '@/components/ui/dropdown-menu'

const getIconComponent = (iconName: string) => {
  if (!iconName) return null
  const pascalCase = iconName.split('-').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join('')
  const Icon = (LucideIcons as Record<string, any>)[pascalCase]
  return Icon ? <Icon size={16} /> : null
}

export default function Sidebar() {
  const { language } = useLanguage()
  const location = useLocation()
  const { data: menus = [], isLoading: loading } = useMenus()
  const { data: permissions = [] } = useRolePermissions()

  const getMenuName = (menu: MenuItem) => {
    return language === 'en' ? menu.menu_Name_EN : menu.menu_Name
  }

 const canViewMenu = (menuId: string) => {
  const permission = permissions.find((p) => p.menu_ID === menuId)
  return permission?.can_View ?? false
}

  const rootMenus = menus.filter((m) => 
    m.menu_Level === 1 && 
    m.is_Active && 
    (!m.parent_ID || m.parent_ID === '' || m.parent_ID === m.menu_ID) && 
    m.menu_ID !== 'HT' &&
    canViewMenu(m.menu_ID)
  )

  const getChildren = (parentId: string) => {
  const children = menus.filter((m) => m.parent_ID === parentId && m.menu_ID !== parentId && m.is_Active)
  return children.filter(m => canViewMenu(m.menu_ID))
}

  const isActive = (path: string) => {
    return location.pathname === path
  }

  if (loading || !menus.length) {
    return (
      <div className="bg-white border-b shadow-sm">
        <div className="px-4 py-3 flex items-center gap-1">
          <div className="h-8 w-24 bg-gray-200 rounded-md animate-pulse"></div>
          <div className="h-8 w-20 bg-gray-200 rounded-md animate-pulse"></div>
          <div className="h-8 w-28 bg-gray-200 rounded-md animate-pulse"></div>
        </div>
      </div>
    )
  }

  const renderMenuItems = (parentId: string) => {
  const children = getChildren(parentId)
  
  const items = children.map((child) => {
    const grandchildren = getChildren(child.menu_ID)
    const hasGrandchildren = grandchildren.length > 0

    if (hasGrandchildren) {
  return (
    <DropdownMenuSub key={child.menu_ID}>
      <DropdownMenuSubTrigger className="cursor-pointer flex items-center gap-2">
        {child.icon && <span className="text-gray-500">{getIconComponent(child.icon)}</span>}
        {getMenuName(child)}
      </DropdownMenuSubTrigger>
      <DropdownMenuPortal>
        <DropdownMenuSubContent 
          className="w-[220px] bg-white border shadow-lg"
          sideOffset={2}
        >
          {renderMenuItems(child.menu_ID)}
        </DropdownMenuSubContent>
      </DropdownMenuPortal>
    </DropdownMenuSub>
  )
}

    if (child.path) {
      return (
        <DropdownMenuItem key={child.menu_ID} asChild>
          <Link 
            to={child.path}
            className="cursor-pointer flex items-center gap-2 w-full"
          >
            {child.icon && <span className="text-gray-500">{getIconComponent(child.icon)}</span>}
            {getMenuName(child)}
          </Link>
        </DropdownMenuItem>
      )
    }

    return (
      <DropdownMenuItem 
        key={child.menu_ID} 
        disabled
        className="flex items-center gap-2"
      >
        {child.icon && <span className="text-gray-500">{getIconComponent(child.icon)}</span>}
        {getMenuName(child)}
      </DropdownMenuItem>
    )
  })
  return items
}

  return (
    <nav className="bg-white sticky top-0 z-50 backdrop-blur-sm bg-white/95 font-sans">
      <div className="pl-4 py-2 flex items-center gap-0">
        <Link
          to="/"
          className={`group px-3 py-2 text-[14px] font-medium rounded-lg flex items-center gap-2 transition-all duration-200 ease-in-out ${
            isActive('/') 
              ? 'text-blue-600 bg-blue-50' 
              : 'text-gray-700 hover:text-blue-600 hover:bg-blue-50'
          }`}
        >
          <FiHome size={17} className={`transition-transform duration-200 group-hover:scale-110 ${
            isActive('/') ? 'text-blue-600' : ''
          }`} />
          <span>Trang chủ</span>
        </Link>

        {rootMenus.map((menu) => {
          const children = getChildren(menu.menu_ID)
          const hasChildren = children.length > 0

          if (menu.path) {
            return (
              <div key={menu.menu_ID} className="flex items-center">
                <div className="w-px h-5 bg-gray-300 mx-1"></div>
                <Link
                  to={menu.path}
                  className={`px-3 py-2 text-[14px] font-medium rounded-lg flex items-center gap-2 transition-all duration-200 ease-in-out ${
                    isActive(menu.path)
                      ? 'text-blue-600 bg-blue-50'
                      : 'text-gray-700 hover:text-blue-600 hover:bg-blue-50'
                  }`}
                >
                  {menu.icon && <span className="text-gray-500">{getIconComponent(menu.icon)}</span>}
                  {getMenuName(menu)}
                </Link>
              </div>
            )
          }

          if (hasChildren) {
            return (
              <div key={menu.menu_ID} className="flex items-center">
                <div className="w-px h-5 bg-gray-300 mx-1"></div>
                <DropdownMenu>
                  <DropdownMenuTrigger className="group px-3 py-2 text-[14px] font-medium text-gray-700 hover:text-blue-600 hover:bg-blue-50 rounded-lg flex items-center gap-1.5 transition-all duration-200 ease-in-out outline-none">
                    {menu.icon && <span className="text-gray-500">{getIconComponent(menu.icon)}</span>}
                    <span>{getMenuName(menu)}</span>
                    <FiChevronDown 
                      size={15} 
                      className="transition-transform duration-200 group-data-[state=open]:rotate-180" 
                    />
                  </DropdownMenuTrigger>
                  <DropdownMenuContent 
                    align="start" 
                    className="w-[220px] animate-in fade-in-0 zoom-in-95 duration-200 font-sans"
                    sideOffset={8}
                  >
                    {renderMenuItems(menu.menu_ID)}
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            )
          }

          return (
            <div key={menu.menu_ID} className="flex items-center">
              <div className="w-px h-5 bg-gray-300 mx-1"></div>
              <button
                className="px-3 py-2 text-[14px] font-medium text-gray-700 hover:text-blue-600 hover:bg-blue-50 rounded-lg flex items-center gap-2 transition-all duration-200 ease-in-out"
              >
                {menu.icon && <span className="text-gray-500">{getIconComponent(menu.icon)}</span>}
                {getMenuName(menu)}
              </button>
            </div>
          )
        })}
      </div>
    </nav>
  )
}
