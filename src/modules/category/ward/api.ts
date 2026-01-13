import { axiosInstance } from '@/shared/axios'

export interface Ward {
  ward_ID: string
  ward_Name: string
  remark: string | null
  district_ID: string
  province_ID: string
  create_Date: string | null
  create_User: string | null
  modified_Date: string | null
  modified_User: string | null
  province_ID_NEW: string
  ward_ID_NEW: number
  ward_Name_NEW: string
}

export interface WardNew {
  ward_ID_NEW: number
  ward_Name_NEW: string
}

export const getWardsByDistrictApi = (provinceId: string, districtId: string) =>
  axiosInstance.get<{ success: boolean; message: string; messageVi: string; data: Ward[] }>(`/category/Ward/province/${provinceId}/district/${districtId}`)

export const getWardsNewApi = (provinceId: string) =>
  axiosInstance.get<WardNew[]>(`/category/Ward/province/${provinceId}`)
