import { axiosInstance } from '@/shared/axios'

export interface UnionReward {
  Person_ID: string
  Person_Name: string
  Department_Current: string
  Decided_Number: string
  Nation_Name: string
  Male: string
  Female: string
  Birthday: string
  Position_Name: string
  Position_Union: string
  Date_Come_In: string
  Date_Join_Union: string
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
