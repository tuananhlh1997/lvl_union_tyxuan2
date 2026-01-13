import { useQuery } from '@tanstack/react-query'
import { getMenusApi, getRolePermissionsApi } from './api'
import { queryKeys } from '@/shared/lib/query-keys'
import { useAuthStore } from '../auth/authStore'

export const useMenus = () => {
  return useQuery({
    queryKey: queryKeys.menu.list(),
    queryFn: () => getMenusApi().then((res) => {
      const menus = res.data.data
      const pathMap: Record<string, string> = {
        'DM-HV': '/danhmuc/hocvan',
      }
      return menus.map(m => ({
        ...m,
        path: m.path || pathMap[m.menu_ID],
      }))
    }),
    staleTime: Infinity,
  })
}

export const useRolePermissions = () => {
  const user = useAuthStore((s) => s.user)
  const role = user?.roles || ''
  
  return useQuery({
    queryKey: queryKeys.menu.permissions(role),
    queryFn: () => getRolePermissionsApi(role).then((res) => res.data.data),
    enabled: !!role,
  })
}
