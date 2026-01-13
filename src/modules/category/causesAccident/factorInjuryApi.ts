import { axiosInstance } from '@/shared/axios'

export interface FactorInjury {
  factors_Contributing_Injury_ID: string
  factors_Contributing_Injury_Name: string
  remark: string
  user_ID: string
  modified_Date: string
}

export const getFactorsInjuryApi = () =>
  axiosInstance.get<{ success: boolean; message: string; messageVi: string; data: FactorInjury[] }>('/category/CausesOccupationalAccident/factors-contributing-injury')

export const createFactorInjuryApi = (data: Omit<FactorInjury, 'modified_Date'>) =>
  axiosInstance.post('/category/CausesOccupationalAccident/factors-contributing-injury', data)

export const updateFactorInjuryApi = (id: string, data: Omit<FactorInjury, 'modified_Date'>) =>
  axiosInstance.put(`/category/CausesOccupationalAccident/factors-contributing-injury/${id}`, data)

export const deleteFactorInjuryApi = (id: string) =>
  axiosInstance.delete(`/category/CausesOccupationalAccident/factors-contributing-injury/${id}`)

export const exportFactorsInjuryExcelApi = (data: Array<{ factors_Contributing_Injury_ID: string; factors_Contributing_Injury_Name: string; remark: string }>) =>
  axiosInstance.post('/category/CausesOccupationalAccident/factors-contributing-injury/export-excel', { data }, { responseType: 'blob' })
