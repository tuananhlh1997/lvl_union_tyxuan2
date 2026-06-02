import { axiosInstance } from "@/shared/axios"

export interface MenuPermission {
  menuId: string
  menuName: string
  canView: boolean
  canAdd: boolean
  canEdit: boolean
  canDelete: boolean
  canReport: boolean
  canExport: boolean
  roleId?: string
}

export const getRolePermissionsApi = (roleId: string) =>
  axiosInstance.get<{ success: boolean; message: string; messageVi: string; data: MenuPermission[] }>(`/MenuRolePermission/roles/${roleId}`)

export interface SetPermissionRequest {
  menuId: string
  roleId: string
  canView: boolean
  canAdd: boolean
  canEdit: boolean
  canDelete: boolean
  canReport: boolean
  canExport: boolean
}

export const setSingleRolePermissionApi = (payload: SetPermissionRequest) =>
  axiosInstance.post('/MenuRolePermission/set', payload)

export interface UpdatePermissionRequest {
  canView: boolean
  canAdd: boolean
  canEdit: boolean
  canDelete: boolean
  canReport: boolean
  canExport: boolean
}

export const setRolePermissionsApi = (roleId: string, permissions: Array<{ menuId: string } & UpdatePermissionRequest>) =>
  Promise.all(permissions.map(p =>
    axiosInstance.put(`/MenuRolePermission/${p.menuId}/roles/${roleId}`, {
      canView: p.canView,
      canAdd: p.canAdd,
      canEdit: p.canEdit,
      canDelete: p.canDelete,
      canReport: p.canReport,
      canExport: p.canExport,
    })
  ))

export interface Menu {
  menuId: string
  menuName: string
  parentId?: string | null
  sortOrder?: number
  path?: string | null
  software?: string
}

export const getMenusApi = () =>
  axiosInstance.get<{ success: boolean; message: string; messageVi: string; data: Menu[] }>('/WebMenu')

export const deleteRolePermissionApi = (menuId: string, roleId: string) =>
  axiosInstance.delete(`/MenuRolePermission/${menuId}/roles/${roleId}`)
