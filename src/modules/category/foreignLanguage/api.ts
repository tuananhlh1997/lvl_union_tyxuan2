import { axiosInstance } from '@/shared/axios'

export interface ForeignLanguage {
  foreign_Language_ID: string
  foreign_Language_Name: string
  remark: string | null
  user_serial_Key: string
  modified_Date: string
}

export const getForeignLanguagesApi = () =>
  axiosInstance.get<{ success: boolean; message: string; messageVi: string; data: ForeignLanguage[] }>('/category/ForeignLanguage')

export const createForeignLanguageApi = (data: Omit<ForeignLanguage, 'modified_Date'>) =>
  axiosInstance.post('/category/ForeignLanguage', data)

export const updateForeignLanguageApi = (foreignLanguageId: string, data: Omit<ForeignLanguage, 'modified_Date'>) =>
  axiosInstance.put(`/category/ForeignLanguage/${foreignLanguageId}`, data)

export const deleteForeignLanguageApi = (foreignLanguageId: string) =>
  axiosInstance.delete(`/category/ForeignLanguage/${foreignLanguageId}`)

export const exportForeignLanguagesExcelApi = (data: Array<{ foreign_Language_ID: string; foreign_Language_Name: string; remark: string | null }>) =>
  axiosInstance.post('/category/ForeignLanguage/export-excel', { data }, { responseType: 'blob' })
