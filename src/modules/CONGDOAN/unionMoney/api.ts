import { axiosInstance } from '@/shared/axios'

export interface UnionMoneyData {
  personName: string
  personId: string
  personSerialKey: string
  departmentCurrent: string
  decidedNumber: string
  nationName: string
  male: string
  female: string
  birthday: string
  dateJoinUnion: string
  unionMoney: number
  otherMoney: number
  signed: string
  remark: string | null
}

export const getUnionMoneyApi = (monthYear: string) =>
  axiosInstance.get<{ success: boolean; message: string; data: UnionMoneyData[] }>(
    `/union/function/UnionMoney/${monthYear}`
  )

export const checkUnionMoneyApi = (monthYear: string) =>
  axiosInstance.get<{ success: boolean; message: string; data: boolean }>(
    `/union/function/UnionMoney/check/${monthYear}`
  )

export interface UnionMoneyPayload {
  monthYear: string
  money: number
  otherMoney: number
}

export interface UnionMoneyPersonPayload {
  monthYear: string
  personSerialKey: string
  unionMoney: number
  otherMoney: number
  remark?: string
}

export const addUnionMoneyApi = (payload: UnionMoneyPayload) =>
  axiosInstance.post<{ success: boolean; message: string }>(
    `/union/function/UnionMoney`,
    payload
  )

export const updateUnionMoneyPersonApi = (payload: UnionMoneyPersonPayload) =>
  axiosInstance.put<{ success: boolean; message: string }>(
    `/union/function/UnionMoney`,
    payload
  )

export const deleteUnionMoneyApi = (monthYear: string) =>
  axiosInstance.delete<{ success: boolean; message: string }>(
    `/union/function/UnionMoney/${monthYear}`
  )

