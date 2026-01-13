import { axiosInstance } from '@/shared/axios'

export interface Vacation {
  vacation_Serial_Key: string
  vacation_ID: string
  vacation_Name: string
  vacation_Name_CN: string | null
  salary_Percent: number
  remark: string
  user_Serial_Key: string
  modified_Date: string
}

export const getVacationsApi = () =>
  axiosInstance.get<{ success: boolean; message: string; messageVi: string; data: Vacation[] }>('/category/Vacation')

export const createVacationApi = (data: Omit<Vacation, 'modified_Date'>) =>
  axiosInstance.post('/category/Vacation', data)

export const updateVacationApi = (vacationId: string, data: { vacation_Name: string; vacation_Name_CN: string | null; salary_Percent: number; remark: string; user_Serial_Key: string }) =>
  axiosInstance.put(`/category/Vacation/${vacationId}`, data)

export const deleteVacationApi = (vacationId: string) =>
  axiosInstance.delete(`/category/Vacation/${vacationId}`)

export const exportVacationsExcelApi = (data: Array<{ vacation_Serial_Key: string; vacation_ID: string; vacation_Name: string; remark: string }>) =>
  axiosInstance.post('/category/Vacation/export-excel', { data }, { responseType: 'blob' })
