import { axiosInstance } from '@/shared/axios'

export interface District {
  district_ID: string
  district_Name: string
  remark: string | null
  province_ID: string
  create_Date: string | null
  create_User: string | null
  modified_Date: string | null
}

export const getDistrictsByProvinceApi = (provinceId: string) =>
  axiosInstance.get<{ success: boolean; message: string; messageVi: string; data: District[] }>(`/category/District/province/${provinceId}`)
