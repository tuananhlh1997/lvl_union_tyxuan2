import { axiosInstance } from "@/shared/axios"

export interface MenuItem {
  menu_ID: string
  menu_Name: string
  menu_Name_EN: string
  parent_ID: string | null
  path: string | null
  icon: string
  menu_Level: number
  sort_Order: number
  is_Active: boolean
  children: MenuItem[]
}

export interface MenuResponse {
  success: boolean
  message: string
  messageVi: string
  data: MenuItem[]
}

export interface RolePermission {
  menu_ID: string
  role_ID: string
  can_View: boolean
  can_Add: boolean
  can_Edit: boolean
  can_Delete: boolean
  can_Report: boolean
  can_Export: boolean
  menu_Name: string
  role_Name: string | null
}

export interface RolePermissionResponse {
  success: boolean
  message: string
  messageVi: string
  data: RolePermission[]
}

export interface SetPermissionPayload {
  menu_ID: string
  role_ID: string
  can_View: boolean
  can_Add: boolean
  can_Edit: boolean
  can_Delete: boolean
  can_Report: boolean
  can_Export: boolean
}

export const getMenusApi = () =>
  axiosInstance.get<MenuResponse>('/WebMenu', {
    headers: {
      Authorization: ''
    }
  })

export const getRolePermissionsApi = (roleName: string) =>
  axiosInstance.get<RolePermissionResponse>(`/MenuRolePermission/roles/${roleName}`)

export const setRolePermissionApi = (payload: SetPermissionPayload) =>
  axiosInstance.post('/MenuRolePermission/set', payload)

export const createMenuApi = (data: MenuItem) =>
  axiosInstance.post('/api/WebMenu', data)
