import { axiosInstance } from "@/shared/axios"
import { useAuthStore } from "@/modules/auth/authStore"

export interface MenuItem {
  menu_ID: string
  menu_Name: string
  menu_Name_EN?: string
  parent_ID: string | null
  path: string | null
  icon: string
  menu_Level: number
  sort_Order: number
  is_Active?: boolean
  can_View?: boolean
  can_Add?: boolean
  can_Edit?: boolean
  can_Delete?: boolean
  can_Report?: boolean
  can_Export?: boolean
  children: MenuItem[]
  component?: string
}

export interface MenuResponse {
  success: boolean
  message: string
  messageVi: string
  data: MenuItem[]
}

export interface RolePermission {
  menu_ID: string
  can_View: boolean
  can_Add: boolean
  can_Edit: boolean
  can_Delete: boolean
  can_Report: boolean
  can_Export: boolean
}

export const getMenusApi = (language: string = 'vn') => {
  const user = useAuthStore.getState().user
  const systemType = useAuthStore.getState().systemType
  const userId = user?.user_ID || ''
  
  return axiosInstance.post<MenuResponse>('/WebMenu/MenuHierarchical', {
    userId,
    language,
    software: systemType
  })
}
