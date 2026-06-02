import { axiosInstance } from '@/shared/axios'

export interface WebMenu {
  menuId: string
  menuName: string
  menuNameEn: string
  parentId: string | null
  path: string | null
  icon: string
  menuLevel: number
  sortOrder: number
  software: string
  isActive: boolean
}

export const getMenusApi = () =>
  axiosInstance.get<{ success: boolean; message: string; messageVi: string; data: WebMenu[] }>('/WebMenu')

export interface CreateMenuRequest {
  menuName: string
  menuNameEn: string
  parentId: string | null
  path: string | null
  icon: string
  menuLevel: number
  sortOrder: number
  software: string
  isActive: boolean
}

export const createMenuApi = (data: CreateMenuRequest) =>
  axiosInstance.post('/WebMenu', data)

export interface UpdateMenuRequest {
  menuName: string
  menuNameEn: string
  parentId: string | null
  path: string | null
  icon: string
  menuLevel: number
  sortOrder: number
  software: string
  isActive: boolean
}

export const updateMenuApi = (menuId: string, data: UpdateMenuRequest) =>
  axiosInstance.put(`/WebMenu/${menuId}`, data)

export const deleteMenuApi = (menuId: string) =>
  axiosInstance.delete(`/WebMenu/${menuId}`)

export interface Program {
  id: string
  name: string
}

export const getProgramsApi = () =>
  axiosInstance.get<{ success: boolean; message: string; messageVi: string; data: Program[] }>('/WebMenu')
