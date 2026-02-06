import { axiosInstance } from '@/shared/axios'

export interface UnionMoneyData {
  person_Name: string
  person_ID: string
  department_Current: string
  decided_Number: string
  nation_Name: string
  male: string
  female: string
  birthday: string
  date_Join_Union: string
  union_Money: number
  other_Money: number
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
  personKey: string
  unionMoney: number
  otherMoney: number
}

export const addUnionMoneyApi = (payload: UnionMoneyPayload) =>
  axiosInstance.post<{ success: boolean; message: string }>(
    `/union/function/UnionMoney`,
    payload
  )

export const updateUnionMoneyApi = (payload: UnionMoneyPayload) =>
  axiosInstance.put<{ success: boolean; message: string }>(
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

export const exportUnionMoneyExcelApi = (data: UnionMoneyData[]) =>
  axiosInstance.post('/union/function/UnionMoney/export-excel', { data }, { responseType: 'blob' })
