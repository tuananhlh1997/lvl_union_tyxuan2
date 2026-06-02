import { axiosInstance } from '@/shared/axios'

export interface UnionMember {
  personName: string
  departmentCurrent: string
  personId: string
  decidedNumber: string
  nationName: string
  male: string
  female: string
  birthday: string
  partyPosition: string | null
  positionName: string
  positionUnion: string
  educationName: string
  qualificationName: string
  politicalLevel: string
  dateComeIn: string
  signedContractDate: string
  dateJoinUnion: string
  remark: string | null
}

export const getUnionListApi = (fromDate: string, toDate: string) => {
  return axiosInstance.post<{ success: boolean; message: string; data: UnionMember[] }>('/union/statistical/UnionList', {
    fromDate,
    toDate,
  })
}
