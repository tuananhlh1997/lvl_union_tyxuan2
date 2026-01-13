import { axiosInstance } from '@/shared/axios'

export interface Position {
  position_ID: string
  position_Name: string
  remark?: string | null
  user_serial_Key: string
  modified_Date: string
}

export const getPositionsApi = () =>
  axiosInstance.get<{ success: boolean; message: string; messageVi: string; data: Position[] }>('/category/Position')

export const createPositionApi = (data: Omit<Position, 'modified_Date'>) =>
  axiosInstance.post('/category/Position', data)

export const updatePositionApi = (positionId: string, data: Omit<Position, 'modified_Date'>) =>
  axiosInstance.put(`/category/Position/${positionId}`, data)

export const deletePositionApi = (positionId: string) =>
  axiosInstance.delete(`/category/Position/${positionId}`)

export const exportPositionsExcelApi = (data: Array<{ position_ID: string; position_Name: string; remark?: string | null }>) =>
  axiosInstance.post('/category/Position/export-excel', { data }, { responseType: 'blob' })
