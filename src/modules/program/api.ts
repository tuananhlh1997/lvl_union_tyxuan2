import { http } from '@/shared/lib/http'

export interface WebMenu {
  menu_ID: string
  menu_Name: string
  menu_Name_EN: string
  parent_ID: string | null
  path: string | null
  icon: string
  menu_Level: number
  sort_Order: number
  is_Active: boolean
  children: WebMenu[]
}

export const getMenusApi = () =>
  http.get<{ success: boolean; message: string; messageVi: string; data: WebMenu[] }>('/WebMenu')

export interface CreateMenuData {
  menu_Name: string
  menu_Name_EN: string
  parent_ID: string | null
  path: string | null
  icon: string
  sort_Order: number
  is_Active: boolean
}

export const createMenuApi = (data: CreateMenuData) =>
  http.post('/WebMenu', data)

export interface UpdateMenuData {
  menu_Name: string
  menu_Name_EN: string
  parent_ID: string | null
  path: string | null
  icon: string
  sort_Order: number
  is_Active: boolean
}

export const updateMenuApi = (menuId: string, data: UpdateMenuData) =>
  http.put(`/WebMenu/${menuId}`, data)

export const deleteMenuApi = (menuId: string) =>
  http.delete(`/WebMenu/${menuId}`)
