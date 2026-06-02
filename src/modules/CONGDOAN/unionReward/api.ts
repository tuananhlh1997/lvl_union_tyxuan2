import { axiosInstance } from '@/shared/axios'

export interface UnionReward {
  personId: string
  personName: string
  departmentCurrent: string
  decidedNumber: string
  nationName: string
  male: string
  female: string
  birthday: string
  positionName: string
  positionUnion: string
  dateComeIn: string
  dateJoinUnion: string
  [key: string]: string | null
}

export const getUnionRewardByYearsApi = (startYear: number, endYear: number) => {
  return axiosInstance.post<{ success: boolean; message: string; data: UnionReward[] }>('/union/function/UnionReward/get-by-years', {
    startYear,
    endYear,
  })
}

export const createUnionRewardApi = (payload: { personSerialKey: string; year: number; rewardName: string }) => {
  return axiosInstance.post('/union/function/UnionReward', payload)
}

export const downloadUnionRewardTemplateApi = () => {
  return axiosInstance.get('/union/function/UnionReward/download-template', {
    responseType: 'blob'
  })
}
