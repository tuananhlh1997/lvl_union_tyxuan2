import { axiosInstance } from '@/shared/axios'

export interface UnionMember {
  person_Name: string
  department_Current: string
  person_ID: string
  decided_Number: string
  nation_Name: string
  male: string
  female: string
  birthday: string
  position_Party: string | null
  position_Name: string
  position_Union: string
  education_Name: string
  qualification_Name: string
  political_Level: string
  date_Come_In: string
  signed_Contract_Date: string
  date_Join_Union: string
  ghichu: string | null
}

export const getUnionListApi = (fromDate: string, toDate: string) => {
  return axiosInstance.post<{ success: boolean; message: string; data: UnionMember[] }>('/union/statistical/UnionList', {
    fromDate,
    toDate,
  })
}
