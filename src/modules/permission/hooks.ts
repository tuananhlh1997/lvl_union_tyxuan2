import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { getRolePermissionsApi, setRolePermissionsApi, getMenusApi, deleteRolePermissionApi, setSingleRolePermissionApi } from './api'
import { decodeJWT } from '@/shared/lib/jwt'
import { useAuthStore } from '../auth/authStore'

export const useRolePermissions = (roleId: string) => {
  return useQuery({
    queryKey: ['rolePermissions', roleId],
    queryFn: async () => {
      const res = await getRolePermissionsApi(roleId)
      return res.data.data.map(p => ({ ...p, role_ID: roleId }))
    },
    enabled: !!roleId,
  })
}

export const useMenus = () => {
  return useQuery({
    queryKey: ['menus'],
    queryFn: async () => {
      const res = await getMenusApi()
      return res.data.data || []
    },
  })
}

export const useSetRolePermissions = () => {
  const queryClient = useQueryClient()
  const accessToken = useAuthStore((s) => s.accessToken)
  const decoded = decodeJWT(accessToken || '')
  const userRole = decoded?.['http://schemas.microsoft.com/ws/2008/06/identity/claims/role'] || ''
  
  return useMutation({
    mutationFn: ({ roleId, permissions }: { roleId: string; permissions: Parameters<typeof setRolePermissionsApi>[1] }) =>
      setRolePermissionsApi(roleId, permissions),
    onSuccess: (_, { roleId }) => {
      queryClient.invalidateQueries({ queryKey: ['rolePermissions', roleId] })
      if (userRole) {
        queryClient.invalidateQueries({ queryKey: ['rolePermissions', userRole] })
      }
    },
  })
}

export const useSetSingleRolePermission = () => {
  const queryClient = useQueryClient()
  const accessToken = useAuthStore((s) => s.accessToken)
  const decoded = decodeJWT(accessToken || '')
  const userRole = decoded?.['http://schemas.microsoft.com/ws/2008/06/identity/claims/role'] || ''
  
  return useMutation({
    mutationFn: setSingleRolePermissionApi,
    onSuccess: (_, { role_ID }) => {
      queryClient.invalidateQueries({ queryKey: ['rolePermissions', role_ID] })
      if (userRole) {
        queryClient.invalidateQueries({ queryKey: ['rolePermissions', userRole] })
      }
    },
  })
}

export const useDeleteRolePermission = () => {
  const queryClient = useQueryClient()
  const accessToken = useAuthStore((s) => s.accessToken)
  const decoded = decodeJWT(accessToken || '')
  const userRole = decoded?.['http://schemas.microsoft.com/ws/2008/06/identity/claims/role'] || ''
  
  return useMutation({
    mutationFn: ({ menuId, roleId }: { menuId: string; roleId: string }) =>
      deleteRolePermissionApi(menuId, roleId),
    onSuccess: (_, { roleId }) => {
      queryClient.invalidateQueries({ queryKey: ['rolePermissions', roleId] })
      if (userRole) {
        queryClient.invalidateQueries({ queryKey: ['rolePermissions', userRole] })
      }
    },
  })
}
