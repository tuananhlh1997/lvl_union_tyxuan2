import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { getRolePermissionsApi, setRolePermissionsApi, getMenusApi, deleteRolePermissionApi, setSingleRolePermissionApi } from './api'
import { useAuthStore } from '@/modules/auth/authStore'

export const useRolePermissions = (roleId: string) => {
  return useQuery({
    queryKey: ['rolePermissions', roleId],
    queryFn: async () => {
      const res = await getRolePermissionsApi(roleId)
      return res.data.data.map(p => ({ ...p, roleId: roleId }))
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

export const useCurrentUserPermissions = (menuId: string) => {
  const user = useAuthStore((s) => s.user)
  const userRole = user?.roles || ''
  const isAdmin = userRole === 'ADMIN'
  
  return useQuery({
    queryKey: ['rolePermissions', userRole, menuId],
    queryFn: async () => {
      if (!userRole) return null
      if (isAdmin) return { canView: true, canAdd: true, canEdit: true, canDelete: true, canReport: true, canExport: true }
      const res = await getRolePermissionsApi(userRole)
      return res.data.data.find(p => p.menuId === menuId) || null
    },
    enabled: !!userRole && !!menuId,
  })
}

export const useSetRolePermissions = () => {
  const queryClient = useQueryClient()
  const user = useAuthStore((s) => s.user)
  const userRole = user?.roles || ''
  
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
  const user = useAuthStore((s) => s.user)
  const userRole = user?.roles || ''
  
  return useMutation({
    mutationFn: setSingleRolePermissionApi,
    onSuccess: (_, { roleId }) => {
      queryClient.invalidateQueries({ queryKey: ['rolePermissions', roleId] })
      if (userRole) {
        queryClient.invalidateQueries({ queryKey: ['rolePermissions', userRole] })
      }
    },
  })
}

export const useDeleteRolePermission = () => {
  const queryClient = useQueryClient()
  const user = useAuthStore((s) => s.user)
  const userRole = user?.roles || ''
  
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
