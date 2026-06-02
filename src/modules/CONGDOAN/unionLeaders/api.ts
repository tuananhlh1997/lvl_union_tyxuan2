import { axiosInstance } from '@/shared/axios'

export interface UnionLeader {
  personName: string
  departmentCurrent: string
  personId: string
  nationName: string
  male: string
  female: string
  birthday: string
  homeAddress: string
  positionName: string
  positionUnion: string
  appointmentDate: string
  education: string
  qualification: string
  politicalLevel: string
  dateComeIn: string
  dateJoinUnion: string
  phoneNumber: string
  remark: string
}

export const getUnionLeadersApi = (fromYear: number, toYear: number) => {
  return axiosInstance.get<{ success: boolean; message: string; data: UnionLeader[] }>(
    `/union/statistical/UnionList/leaders/${fromYear}/${toYear}`
  )
}
