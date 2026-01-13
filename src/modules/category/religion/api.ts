import { axiosInstance } from '@/shared/axios'

export interface Religion {
  religion_Serial_Key: string
  religion_Name: string
  isActive: boolean
  modified_Date: string
  user_Serial_Key: string
}

export const getReligionsApi = () =>
  axiosInstance.get<{ success: boolean; message: string; messageVi: string; data: Religion[] }>('/category/Religion')

export const createReligionApi = (data: Omit<Religion, 'modified_Date'>) =>
  axiosInstance.post('/category/Religion', data)

export const updateReligionApi = (religionKey: string, data: Omit<Religion, 'modified_Date'>) =>
  axiosInstance.put(`/category/Religion/${religionKey}`, data)

export const deleteReligionApi = (religionKey: string) =>
  axiosInstance.delete(`/category/Religion/${religionKey}`)

export const exportReligionsExcelApi = (data: Array<{ religion_Serial_Key: string; religion_Name: string }>) =>
  axiosInstance.post('/category/Religion/export-excel', { data }, { responseType: 'blob' })
