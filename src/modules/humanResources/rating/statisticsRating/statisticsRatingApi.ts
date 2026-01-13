import { axiosInstance } from '@/shared/axios'

export interface StatisticsRating {
  department_ID: string
  tongSoNguoi: string
  oo: string
  phanTramOO: string
  op: string
  phanTramOP: string
  a: string
  phanTramA: string
  b: string
  phanTramB: string
  c_D: string
  phanTramC_D: string
  ox: string
  phanTramOX: string
  hs: string
  phanTramHS: string
  stt: string
}

export interface StatisticsRatingRequest {
  isDetail: boolean
  manager: boolean
  year: number
  month: number
  factory: string
}

export interface DetailRatingRequest {
  manager: boolean
  year: number
  month: number
}

export const getStatisticsRatingApi = (params: StatisticsRatingRequest) =>
  axiosInstance.post<{ success: boolean; message: string; messageVi: string; data: StatisticsRating[] }>(
    '/Person/Rating/DataStatisticsTotalRating',
    params
  )

export const getFactoriesApi = () =>
  axiosInstance.get<{ success: boolean; message: string; messageVi: string; data: { factory: string }[] }>(
    '/Department/factory/khuB'
  )

export const getDetailRatingApi = (params: DetailRatingRequest) =>
  axiosInstance.post<{ success: boolean; message: string; messageVi: string; data: StatisticsRating[] }>(
    '/Person/Rating/DataStatisticsTotalRating/detail',
    params
  )

export const exportStatisticsRatingExcel = async (data: StatisticsRating[]): Promise<void> => {
  const response = await axiosInstance.post(
    '/Person/Rating/DataStatisticsTotalRating/export-statistics-total-excel',
    { data },
    { responseType: 'blob' }
  )
  const url = window.URL.createObjectURL(new Blob([response.data]))
  const link = document.createElement('a')
  link.href = url
  const now = new Date()
  const timestamp = `${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, '0')}${String(now.getDate()).padStart(2, '0')}_${String(now.getHours()).padStart(2, '0')}${String(now.getMinutes()).padStart(2, '0')}${String(now.getSeconds()).padStart(2, '0')}`
  link.setAttribute('download', `ThongKeBinhBau_${timestamp}.xlsx`)
  document.body.appendChild(link)
  link.click()
  link.parentNode?.removeChild(link)
}
