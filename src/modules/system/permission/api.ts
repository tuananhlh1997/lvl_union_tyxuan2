import { axiosInstance } from "@/shared/axios"

export interface MenuPermission {
  menu_ID: string
  menu_Name: string
  can_View: boolean
  can_Add: boolean
  can_Edit: boolean
  can_Delete: boolean
  can_Report: boolean
  can_Export: boolean
  role_ID?: string
}

export const getRolePermissionsApi = (roleId: string) =>
  axiosInstance.get<{ success: boolean; message: string; messageVi: string; data: MenuPermission[] }>(`/MenuRolePermission/roles/${roleId}`)

export const setSingleRolePermissionApi = (payload: {
  menu_ID: string
  role_ID: string
  can_View: boolean
  can_Add: boolean
  can_Edit: boolean
  can_Delete: boolean
  can_Report: boolean
  can_Export: boolean
}) =>
  axiosInstance.post('/MenuRolePermission/set', payload)

export const setRolePermissionsApi = (roleId: string, permissions: Array<{ menu_ID: string; can_View: boolean; can_Add: boolean; can_Edit: boolean; can_Delete: boolean; can_Report: boolean; can_Export: boolean }>) =>
  Promise.all(permissions.map(p =>
    axiosInstance.put(`/MenuRolePermission/${p.menu_ID}/roles/${roleId}`, {
      can_View: p.can_View,
      can_Add: p.can_Add,
      can_Edit: p.can_Edit,
      can_Delete: p.can_Delete,
      can_Report: p.can_Report,
      can_Export: p.can_Export,
    })
  ))

export interface Menu {
  menu_ID: string
  menu_Name: string
  parent_ID?: string | null
  sort_Order?: number
  path?: string | null
  software?: string
}

export const getMenusApi = () =>
  axiosInstance.get<{ success: boolean; message: string; messageVi: string; data: Menu[] }>('/WebMenu', {
    headers: {
      Authorization: ''
    }
  })

export const deleteRolePermissionApi = (menuId: string, roleId: string) =>
  axiosInstance.delete(`/MenuRolePermission/${menuId}/roles/${roleId}`)
