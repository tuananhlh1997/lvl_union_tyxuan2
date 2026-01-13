import { axiosInstance } from '@/shared/axios'

export interface Province {
  province_ID: string
  province_Name: string
  remark: string | null
  create_Date: string
  create_User: string
  modified_Date: string
  modified_User: string
  province_ID_NEW: string
  province_Name_NEW: string
}

export interface ProvinceNew {
  province_ID_NEW: string
  province_Name_NEW: string
}

export const getProvincesApi = () =>
  axiosInstance.get<{ success: boolean; message: string; messageVi: string; data: Province[] }>('/category/Province')

export const getProvincesNewApi = () =>
  axiosInstance.get<ProvinceNew[]>('/category/Province/province-new')
