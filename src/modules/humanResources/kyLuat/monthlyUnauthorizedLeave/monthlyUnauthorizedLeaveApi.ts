import { axiosInstance } from '@/shared/axios'

export interface MonthlyUnauthorizedLeave {
  sothe: string
  ten: string
  donvi: string
  donvicu: string
  department_Adidas: string
  xuong: string
  ngaY1: string
  ngaY2: string
  ngaY3: string
  ngaY4: string
  ngaY5: string
  ngaY6: string
  ngaY7: string
  ngaY8: string
  ngaY9: string
  ngaY10: string
  ngaY11: string
  ngaY12: string
  ngaY13: string
  ngaY14: string
  ngaY15: string
  ngaY16: string
  ngaY17: string
  ngaY18: string
  ngaY19: string
  ngaY20: string
  ngaY21: string
  ngaY22: string
  ngaY23: string
  ngaY24: string
  ngaY25: string
  ngaY26: string
  ngaY27: string
  ngaY28: string
  ngaY29: string
  ngaY30: string
  ngaY31: string
  tongcong: number
  tongconggio: number
  tonggiO_O1: number
  loainv: string | null
  ghichu: string
  ngaythoiviec: string | null
  nghiop: string | null
}

export interface MonthlyUnauthorizedLeaveRequest {
  startDate: string
  endDate: string
  factory: string
  includeTerminated: boolean
  includeTR5: boolean
}

export const getMonthlyUnauthorizedLeaveApi = (params: MonthlyUnauthorizedLeaveRequest) =>
  axiosInstance.post<{ success: boolean; message: string; messageVi: string; data: MonthlyUnauthorizedLeave[] }>(
    '/person/discipline/MonthlyUnauthorizedLeave',
    params
  )

export const getFactoriesApi = () =>
  axiosInstance.get<{ success: boolean; message: string; messageVi: string; data: { factory: string }[] }>(
    '/Department/factory/unionKhuBUnionHC'
  )

export const exportMonthlyUnauthorizedLeaveExcel = async (data: MonthlyUnauthorizedLeave[]): Promise<void> => {
  const response = await axiosInstance.post(
    '/person/discipline/MonthlyUnauthorizedLeave/export-excel',
    { data },
    { responseType: 'blob' }
  )
  const url = window.URL.createObjectURL(new Blob([response.data]))
  const link = document.createElement('a')
  link.href = url
  const now = new Date()
  const timestamp = `${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, '0')}${String(now.getDate()).padStart(2, '0')}_${String(now.getHours()).padStart(2, '0')}${String(now.getMinutes()).padStart(2, '0')}${String(now.getSeconds()).padStart(2, '0')}`
  link.setAttribute('download', `ThongKeNghiOPTheoThang_${timestamp}.xlsx`)
  document.body.appendChild(link)
  link.click()
  link.parentNode?.removeChild(link)
}
