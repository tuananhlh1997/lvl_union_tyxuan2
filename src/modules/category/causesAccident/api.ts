import { axiosInstance } from '@/shared/axios'

export interface CausesAccident {
  causes_Accident_ID: string
  type_Accident: string
  type_Accident_Detail: string
  causes_Accident_Name: string
  type_Job: string
  user_ID: string
  modified_Date: string
}

export const getCausesAccidentsApi = () =>
  axiosInstance.get<{ success: boolean; message: string; messageVi: string; data: CausesAccident[] }>('/category/CausesOccupationalAccident')

export const createCausesAccidentApi = (data: Omit<CausesAccident, 'modified_Date'>) =>
  axiosInstance.post('/category/CausesOccupationalAccident', data)

export const updateCausesAccidentApi = (id: string, data: Omit<CausesAccident, 'modified_Date'>) =>
  axiosInstance.put(`/category/CausesOccupationalAccident/${id}`, data)

export const deleteCausesAccidentApi = (id: string) =>
  axiosInstance.delete(`/category/CausesOccupationalAccident/${id}`)

export const exportCausesAccidentsExcelApi = (data: Array<{ causes_Accident_ID: string; causes_Accident_Name: string; type_Accident: string; type_Accident_Detail: string }>) =>
  axiosInstance.post('/category/CausesOccupationalAccident/export-excel', { data }, { responseType: 'blob' })

export const generateAccidentIdApi = (data: { type_Accident: string; type_Accident_Detail: string }) =>
  axiosInstance.post<{ success: boolean; message: string; messageVi: string; data: string }>('/category/CausesOccupationalAccident/generate-accident-id', data)

export const getTypeAccidentsApi = () =>
  axiosInstance.get<{ success: boolean; message: string; messageVi: string; data: Array<{ key: string; name: string }> }>('/category/CausesOccupationalAccident/type-accidents')

export const getTypeAccidentDetailsApi = () =>
  axiosInstance.get<{ success: boolean; message: string; messageVi: string; data: Array<{ key: string; name: string }> }>('/category/CausesOccupationalAccident/type-accident-details')
