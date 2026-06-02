import { axiosInstance } from "@/shared/axios"
import { useAuthStore } from "@/modules/auth/authStore"
import { useQuery } from "@tanstack/react-query"

export interface MenuItem {
  menuId: string
  menuName: string
  menuNameEn?: string
  parentId: string | null
  path: string | null
  icon: string
  menuLevel: number
  sortOrder: number
  isActive?: boolean
  canView?: boolean
  canAdd?: boolean
  canEdit?: boolean
  canDelete?: boolean
  canReport?: boolean
  canExport?: boolean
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
  menuId: string
  canView: boolean
  canAdd: boolean
  canEdit: boolean
  canDelete: boolean
  canReport: boolean
  canExport: boolean
}

export const getMenusApi = (language: string = 'vn') => {
  const user = useAuthStore.getState().user
  const systemType = useAuthStore.getState().systemType
  const userId = user?.userId || ''
  
  return axiosInstance.post<MenuResponse>('/WebMenu/MenuHierarchical', {
    userId,
    language,
    software: systemType
  })
}

export const useMenus = (language: string = 'vn') => {
  return useQuery({
    queryKey: ['menus', language],
    queryFn: () => getMenusApi(language).then(res => res.data.data),
    staleTime: 1000 * 60 * 10, // 10 minutes
  })
}
