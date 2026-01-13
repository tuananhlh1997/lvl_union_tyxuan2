import { axiosInstance } from '@/shared/axios'

export interface RatingMoney {
  rating_Serial_Key: string
  rating_ID: string
  position_ID: string
  rating_Money: number
  application_Date: string
  modified_Date: string
  user_Serial_Key: string
}

export const getRatingMoneysApi = () =>
  axiosInstance.get<{ success: boolean; message: string; messageVi: string; data: RatingMoney[] }>('/category/RatingMoney')

export const createRatingMoneyApi = (data: { position_ID: string; rating_Serial_Key: string; rating_Money: number; user_Serial_Key: string }) =>
  axiosInstance.post('/category/RatingMoney', data)

export const updateRatingMoneyApi = (positionId: string, ratingSerialKey: string, data: { rating_Money: number; user_Serial_Key: string }) =>
  axiosInstance.put(`/category/RatingMoney/${positionId}/${ratingSerialKey}`, data)

export const deleteRatingMoneyApi = (positionId: string, ratingSerialKey: string) =>
  axiosInstance.delete(`/category/RatingMoney/${positionId}/${ratingSerialKey}`)

export const exportRatingMoneysExcelApi = (data: Array<{ rating_ID: string; position_ID: string; rating_Money: number }>) =>
  axiosInstance.post('/category/RatingMoney/export-excel', { data }, { responseType: 'blob' })
