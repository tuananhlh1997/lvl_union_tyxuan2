import { useQuery } from '@tanstack/react-query'
import { getMenusApi } from './api'
import { queryKeys } from '@/shared/lib/query-keys'
import { useAuthStore } from '../auth/authStore'
import { useLanguage } from '@/shared/i18n/useLanguage'

export const useMenus = () => {
  const systemType = useAuthStore((s) => s.systemType)
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated)
  const accessToken = useAuthStore((s) => s.accessToken)
  const { language } = useLanguage()

  return useQuery({
    queryKey: [...queryKeys.menu.list(systemType), language, accessToken],
    queryFn: () => getMenusApi(language === 'vi' ? 'vn' : language).then((res) => {
      const menus = res.data.data
      const pathMap: Record<string, string> = {
        'DM': '/danhmuc',
        'BC': '/baocao',
        'HT': '/hethong',
        'DM-HV': '/danhmuc/hocvan',
      }
      const processMenu = (m: any) => ({
        ...m,
        path: m.path === '' ? pathMap[m.menu_ID] || '' : (m.path || pathMap[m.menu_ID] || ''),
        is_Active: m.is_Active !== undefined ? m.is_Active : true,
        menu_Name_EN: m.menu_Name_EN || m.menu_Name,
        children: Array.isArray(m.children) ? m.children.map(processMenu) : [],
      })
      return menus.map(processMenu)
    }),
    staleTime: Infinity,
    // Chỉ fetch khi đã authenticated và có token (AuthProvider đảm bảo token đã sẵn sàng)
    enabled: isAuthenticated && !!accessToken,
  })
}
