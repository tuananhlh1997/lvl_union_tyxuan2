import { axiosInstance } from '@/shared/axios'

export interface Decided {
  decided_Serial_Key: string
  decided_Name: string
  remark: string | null
  user_Serial_Key: string
  modified_Date: string
}

export const getDecidedsApi = () =>
  axiosInstance.get<{ success: boolean; message: string; messageVi: string; data: Decided[] }>('/category/Decided')

export const createDecidedApi = (data: Omit<Decided, 'modified_Date'>) =>
  axiosInstance.post('/category/Decided', data)

export const updateDecidedApi = (id: string, data: Omit<Decided, 'modified_Date'>) =>
  axiosInstance.put(`/category/Decided/${id}`, data)

export const deleteDecidedApi = (id: string) =>
  axiosInstance.delete(`/category/Decided/${id}`)

export const exportDecidedsExcelApi = (data: Array<{ decided_Serial_Key: string; decided_Name: string; remark: string }>) =>
  axiosInstance.post('/category/Decided/export-excel', { data }, { responseType: 'blob' })
