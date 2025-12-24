import { axiosInstance } from '@/shared/axios'

export interface MenuItem {
  menu_ID: string
  menu_Name: string
  menu_Name_EN: string
  parent_ID: string
  path: string
  icon: string
  menu_Level: number
  sort_Order: number
  is_Active: boolean
}

export const createMenuApi = (data: MenuItem) => {
  return axiosInstance.post('/api/WebMenu', data)
}
