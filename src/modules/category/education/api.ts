import { axiosInstance } from '@/shared/axios'

export interface Education {
  education_ID: string
  education_Name: string
  remark: string | null
  user_serial_Key: string
  modified_Date: string
}

export const getEducationsApi = () =>
  axiosInstance.get<{ success: boolean; message: string; messageVi: string; data: Education[] }>('/category/Education')

export const createEducationApi = (data: Omit<Education, 'modified_Date'>) =>
  axiosInstance.post('/category/Education', data)

export const updateEducationApi = (educationId: string, data: Omit<Education, 'modified_Date'>) =>
  axiosInstance.put(`/category/Education/${educationId}`, data)

export const deleteEducationApi = (educationId: string) =>
  axiosInstance.delete(`/category/Education/${educationId}`)

export const exportEducationsExcelApi = (data: Array<{ education_ID: string; education_Name: string; remark: string | null }>) =>
  axiosInstance.post('/category/Education/export-excel', { data }, { responseType: 'blob' })
