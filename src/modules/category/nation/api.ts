import { axiosInstance } from '@/shared/axios'

export interface Nation {
  state_Serial_Key: string
  state_Name: string
  nation_Serial_Key: string
  nation_Name: string
  isActive: boolean
  modified_Date: string
  user_Serial_Key: string
}

export const getNationsApi = () =>
  axiosInstance.get<{ success: boolean; message: string; messageVi: string; data: Nation[] }>('/category/Nation')

export const createNationApi = (data: Omit<Nation, 'modified_Date'>) =>
  axiosInstance.post('/category/Nation', data)

export const updateNationApi = (stateSerialKey: string, nationSerialKey: string, data: Omit<Nation, 'modified_Date'>) =>
  axiosInstance.put(`/category/Nation/${stateSerialKey}/${nationSerialKey}`, data)

export const deleteNationApi = (stateSerialKey: string, nationSerialKey: string) =>
  axiosInstance.delete(`/category/Nation/${stateSerialKey}/${nationSerialKey}`)

export const exportNationsExcelApi = (data: Array<{ state_Name: string; nation_Serial_Key: string; nation_Name: string }>) =>
  axiosInstance.post('/category/Nation/export-excel', { data }, { responseType: 'blob' })
