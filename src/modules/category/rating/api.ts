import { axiosInstance } from '@/shared/axios'

export interface Rating {
  rating_Serial_Key: string
  rating_ID: string
  rating_Name: string
  modified_Date: string
  user_Serial_Key: string
}

export const getRatingsApi = () =>
  axiosInstance.get<{ success: boolean; message: string; messageVi: string; data: Rating[] }>('/category/Rating')

export const createRatingApi = (data: Omit<Rating, 'modified_Date'>) =>
  axiosInstance.post('/category/Rating', data)

export const updateRatingApi = (ratingId: string, data: Omit<Rating, 'modified_Date'>) =>
  axiosInstance.put(`/category/Rating/${ratingId}`, data)

export const deleteRatingApi = (ratingId: string) =>
  axiosInstance.delete(`/category/Rating/${ratingId}`)

export const exportRatingsExcelApi = (data: Array<{ rating_Serial_Key: string; rating_ID: string; rating_Name: string }>) =>
  axiosInstance.post('/category/Rating/export-excel', { data }, { responseType: 'blob' })
