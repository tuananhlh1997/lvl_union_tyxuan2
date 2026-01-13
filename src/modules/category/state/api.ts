import { axiosInstance } from '@/shared/axios'

export interface State {
  state_Serial_Key: string
  state_ID: string
  state_Name: string
  remark: string | null
  user_serial_Key: string
  modified_Date: string
}

export const getStatesApi = () =>
  axiosInstance.get<{ success: boolean; message: string; messageVi: string; data: State[] }>('/category/State')

export const createStateApi = (data: Omit<State, 'modified_Date' | 'state_Serial_Key'>) =>
  axiosInstance.post('/category/State', data)

export const updateStateApi = (stateId: string, data: Omit<State, 'modified_Date' | 'state_Serial_Key'>) =>
  axiosInstance.put(`/category/State/${stateId}`, data)

export const deleteStateApi = (stateId: string) =>
  axiosInstance.delete(`/category/State/${stateId}`)

export const exportStatesExcelApi = (data: Array<{ state_ID: string; state_Name: string; remark: string | null }>) =>
  axiosInstance.post('/category/State/export-excel', { data }, { responseType: 'blob' })
