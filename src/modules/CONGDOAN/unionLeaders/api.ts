import { axiosInstance } from '@/shared/axios'

export interface UnionLeader {
  person_Name: string
  department_Current: string
  person_ID: string
  nation_Name: string
  male: string
  female: string
  birthday: string
  home_Address: string
  position_Name: string
  position_Union: string
  appoiment_Date: string
  education: string
  specialize: string
  political_Level: string
  date_Come_In: string
  date_Join_Union: string
  sdt: string
  remark: string
}

export const getUnionLeadersApi = (fromYear: number, toYear: number) => {
  return axiosInstance.get<{ success: boolean; message: string; data: UnionLeader[] }>(
    `/union/statistical/UnionList/leaders/${fromYear}/${toYear}`
  )
}
