import { useQuery } from '@tanstack/react-query'
import { getMenusApi, getRolePermissionsApi } from './api'
import { queryKeys } from '@/shared/lib/query-keys'
import { decodeJWT } from '@/shared/lib/jwt'
import { useAuthStore } from '../auth/authStore'

export const useMenus = () => {
  return useQuery({
    queryKey: queryKeys.menu.list(),
    queryFn: () => getMenusApi().then((res) => res.data.data),
  })
}

export const useRolePermissions = () => {
  const accessToken = useAuthStore((s:any) => s.accessToken)
  const decoded = decodeJWT(accessToken || '')
  const role = decoded?.['http://schemas.microsoft.com/ws/2008/06/identity/claims/role'] || ''
  
  return useQuery({
    queryKey: queryKeys.menu.permissions(role),
    queryFn: () => getRolePermissionsApi(role).then((res) => res.data.data),
    enabled: !!role,
  })
}
