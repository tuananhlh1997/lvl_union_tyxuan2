import { useLanguage } from '@/shared/i18n/useLanguage'
import { type MenuItem } from './api'
import { useMenus, useRolePermissions } from './hooks'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { FiChevronDown } from 'react-icons/fi'
import { DropdownMenuPortal } from '@/components/ui/dropdown-menu'
import { useTabStore } from '@/modules/home/tab-store'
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
  const { data: permissions = [] } = useRolePermissions()

  const getTranslation = (key: string) => {
    const keys = key.split('.')
    let value: any = t
    for (const k of keys) {
      value = value?.[k]
    }
    return value || key
  }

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

  const handleMenuClick = (item: MenuItem) => {
    if (item.path) {
      const tabLabel = getMenuName(item)
      const store = useTabStore.getState()
      const existingTab = store.tabs.find(t => t.id === item.menu_ID)
      const wasClosed = store.isTabClosed(item.menu_ID)
      
      if (wasClosed) {
        const keyMap: Record<string, string[]> = {
          'DM-LHD': ['contractType_searchTerm'],
          'DM-HV': ['education_searchTerm'],
          'DM-CC': ['certificate_searchTerm'],
          'DM-CCTH': ['computerSkill_searchTerm'],
          'DM-NN': ['foreignLanguage_searchTerm'],
          'DM-TT': ['qualification_searchTerm'],
          'DM-TG': ['religion_searchTerm'],
          'DM-TT-HH': ['state_searchTerm'],
          'DM-QG': ['nation_searchTerm'],
          'DM-CVU': ['position_searchTerm'],
          'DM-QD': ['decided_searchTerm'],
          'DM-LP': ['vacation_searchTerm'],
          'DM-NCNL': ['monthHoliday_searchTerm'],
          'DM-LBB': ['rating_searchTerm'],
          'DM-BBCVU': ['ratingMoney_searchTerm'],
          'DM-TNLD': ['causesAccident_searchTerm'],
          'NS-KLLD-NNKL': ['reasonDiscipline_searchTerm'],
          'NS-KLLD-BTKL': ['personDiscipline_fromDate', 'personDiscipline_toDate'],
          'NS-KLLD-TKOPTT': ['monthlyUnauthorizedLeave_startDate', 'monthlyUnauthorizedLeave_endDate', 'monthlyUnauthorizedLeave_factory', 'monthlyUnauthorizedLeave_includeTerminated', 'monthlyUnauthorizedLeave_includeTR5'],
          'NS-BB-BBT': ['ratingMonth_type', 'ratingMonth_value', 'ratingMonth_date'],
          'NS-BB-DGTC': ['standardEvaluation_searchTerm', 'standardEvaluation_year', 'standardEvaluation_standard'],
          'NS-BB-BBCN': ['endYearRating_searchTerm', 'endYearRating_year', 'endYearRating_type', 'endYearRating_factory', 'endYearRating_rating'],
          'NS-BB-TKBB': ['statisticsRating_year', 'statisticsRating_month', 'statisticsRating_factory', 'statisticsRating_isDetail', 'statisticsRating_isManager'],
          'NS-DKKCB': ['medicalRegister_selectedDepartment', 'medicalRegister_selectedDate'],
          'NS-NS-CNHSNS': ['updateProfile_searchText', 'updateProfile_searchType', 'updateProfile_selectedZone', 'updateProfile_hasSearched'],
          'NS-NS-TD': ['recruitment_fromDate', 'recruitment_toDate', 'recruitment_activeTab'],
          'HT-ND': ['user_searchTerm'],
          'HT-CT': ['program_searchTerm'],
          'HT-PQ': ['permission_searchTerm'],
        }
        const keys = keyMap[item.menu_ID] || [`${item.menu_ID}_searchTerm`]
        keys.forEach(key => sessionStorage.removeItem(key))
        store.clearClosedTab(item.menu_ID)
      }
      
      if (existingTab) {
        store.setActiveTab(item.menu_ID)
      } else {
        store.addTab({
          id: item.menu_ID,
          label: tabLabel,
          path: item.path,
          component: item.menu_ID,
        })
      }
      navigate(item.path)
    }
  }

  if (loading || !menus.length) {
    return (
      <div className="px-3 py-2 flex items-center gap-1">
        <div className="h-7 w-20 rounded-md animate-pulse bg-gray-200"></div>
        <div className="h-7 w-16 rounded-md animate-pulse bg-gray-200"></div>
        <div className="h-7 w-24 rounded-md animate-pulse bg-gray-200"></div>
      </div>
    )
  }

  const renderMenuItems = (parentId: string) => {
    const children = getChildren(parentId)
    
    const items = children.flatMap((child, index) => {
      const grandchildren = getChildren(child.menu_ID)
      const hasGrandchildren = grandchildren.length > 0
      const result = []

      if (hasGrandchildren) {
        result.push(
          <DropdownMenuSub key={child.menu_ID}>
            <DropdownMenuSubTrigger 
              className="cursor-pointer flex items-center px-2.5 py-1 rounded-md transition-all duration-200 text-gray-700 hover:text-blue-600 hover:bg-blue-50/80 focus:bg-blue-50/80"
            >
              <span className="text-xs font-medium">{getMenuName(child)}</span>
            </DropdownMenuSubTrigger>
            <DropdownMenuPortal>
              <DropdownMenuSubContent 
                className="w-[240px] transition-colors bg-white border-gray-200"
                sideOffset={2}
              >
                {renderMenuItems(child.menu_ID)}
              </DropdownMenuSubContent>
            </DropdownMenuPortal>
          </DropdownMenuSub>
        )
      } else if (child.path) {
        result.push(
          <DropdownMenuItem 
            key={child.menu_ID} 
            onClick={() => handleMenuClick(child)}
            className="cursor-pointer flex items-center w-full px-2.5 py-1 rounded-md transition-all duration-200 text-gray-700 hover:text-blue-600 hover:bg-blue-50/80 focus:bg-blue-50/80 focus:text-blue-600"
          >
            <span className="text-xs font-medium">{getMenuName(child)}</span>
          </DropdownMenuItem>
        )
      } else {
        result.push(
          <DropdownMenuItem 
            key={child.menu_ID} 
            disabled
            className="flex items-center px-2.5 py-1 rounded-md opacity-50 cursor-not-allowed text-gray-400"
          >
            <span className="text-xs font-medium">{getMenuName(child)}</span>
          </DropdownMenuItem>
        )
      }

      if (index < children.length - 1) {
        result.push(
          <DropdownMenuSeparator 
            key={`separator-${child.menu_ID}`} 
            className="bg-gray-200"
          />
        )
      }

      return result
    })
    return items
  }

  return (
    <nav className="flex-1">
      <div className="py-1.5 flex items-center justify-between">
        <div className="flex items-center gap-1">
          <Link
            to="/"
            className={`relative px-3 py-1.5 text-xs font-medium rounded-lg flex items-center transition-all duration-200 ease-in-out ${
              isActive('/') 
                ? 'text-blue-600 bg-blue-50'
                : 'text-gray-700 hover:text-blue-600 hover:bg-blue-50'
            }`}
          >
            <span>{getTranslation('home.homeMenu')}</span>
            {isActive('/') && (
              <span className="absolute bottom-0 left-1/2 -translate-x-1/2 w-8 h-0.5 rounded-full bg-blue-600"></span>
            )}
          </Link>

          {rootMenus.map((menu) => {
            const children = getChildren(menu.menu_ID)
            const hasChildren = children.length > 0

            if (menu.path) {
              return (
                <div key={menu.menu_ID} className="flex items-center">
                  <div className="w-px h-4 mx-1 transition-colors duration-300 bg-gray-200"></div>
                  <button
                    onClick={() => handleMenuClick(menu)}
                    className={`relative px-3 py-1.5 text-xs font-medium rounded-lg flex items-center transition-all duration-200 ease-in-out ${
                      isActive(menu.path)
                        ? 'text-blue-600 bg-blue-50'
                        : 'text-gray-700 hover:text-blue-600 hover:bg-blue-50'
                    }`}
                  >
                    <span>{getMenuName(menu)}</span>
                    {isActive(menu.path) && (
                      <span className="absolute bottom-0 left-1/2 -translate-x-1/2 w-8 h-0.5 rounded-full bg-blue-600"></span>
                    )}
                  </button>
                </div>
              )
            }

            if (hasChildren) {
              return (
                <div key={menu.menu_ID} className="flex items-center">
                  <div className="w-px h-4 mx-1 transition-colors duration-300 bg-gray-200"></div>
                  <DropdownMenu>
                    <DropdownMenuTrigger 
                      className="group px-3 py-1.5 text-xs font-medium rounded-lg flex items-center gap-1 transition-all duration-200 ease-in-out outline-none text-gray-700 hover:text-blue-600 hover:bg-blue-50 data-[state=open]:bg-blue-50 data-[state=open]:text-blue-600"
                    >
                      <span>{getMenuName(menu)}</span>
                      <FiChevronDown 
                        size={13} 
                        className="transition-transform duration-200 group-data-[state=open]:rotate-180" 
                      />
                    </DropdownMenuTrigger>
                    <DropdownMenuContent 
                      align="start" 
                      className="w-[240px] animate-in fade-in-0 zoom-in-95 duration-200 transition-colors bg-white border-gray-200"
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
                <div className="w-px h-4 mx-1 transition-colors duration-300 bg-gray-200"></div>
                <button
                  className="px-3 py-1.5 text-xs font-medium rounded-lg flex items-center transition-all duration-200 ease-in-out text-gray-700 hover:text-blue-600 hover:bg-blue-50"
                >
                  <span>{getMenuName(menu)}</span>
                </button>
              </div>
            )
          })}
        </div>
      </div>
    </nav>
  )
}
