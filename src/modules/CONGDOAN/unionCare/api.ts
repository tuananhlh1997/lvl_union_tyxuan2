import { axiosInstance } from '@/shared/axios'

export interface UnionVisitData {
  person_Serial_Key: string
  leaderFullName: string | null
  leaderEmployeeId: string | null
  leaderDepartment: string | null
  person_Name: string
  person_ID: string
  department_Current: string
  date_Visit: string
  bank_Number: string
  money_Married: number
  money_Pregnancy_1: number
  money_Pregnancy_2: number
  money_Social_Insurance: number
  money_Miscarriage: number
  money_Hospital_Stay: number
  money_Surgery: number
  money_KHHGD: number
  money_Funeral: number
  money_Difficult: number
  tongcong: number
  signed: string
  decided_Number?: string
  nation_Name?: string
  male?: string
  female?: string
  birthday?: string
  position_Name?: string
  position_Union?: string
  date_Come_In?: string
  signed_Contract_Date?: string
  date_Join_Union?: string
}

export interface Employee {
  person_ID: string
  person_Name: string
  person_Serial_Key: string
  department_Current: string
}

export interface PersonDetail {
  person_ID: string
  person_Name: string
  department_Current: string
}

export interface UnionMemberDetail {
  person_ID: string
  person_Name: string
  department_Current: string
  decided_Number: string
  position_Union: string
  date_Join_Union: string
  date_Come_In: string
  date_Work_End: string
}

export const getUnionVisitApi = (fromDate: string, toDate: string) => {
  return axiosInstance.post<{ success: boolean; message: string; data: UnionVisitData[] }>('/union/function/UnionVisit', {
    fromDate,
    toDate,
  })
}

export const getEmployeesApi = () => {
  return axiosInstance.get<{ data: Employee[] }>('/union/function/UnionMember')
}

export const getPersonDetailApi = (personID: string) => {
  return axiosInstance.get<{ success: boolean; message: string; data: PersonDetail }>(`/Common/person/${personID}`)
}

export const getUnionMemberDetailApi = (personID: string) => {
  return axiosInstance.get<{ success: boolean; message: string; messageVi: string; data: UnionMemberDetail }>(`/Common/union-member/${personID}`)
}

export interface CreateUnionVisitPayload {
  personSerialKey: string
  dateVisit: string
  ttcD_ID: string
  money_Married: number
  money_Pregnancy_1: number
  money_Pregnancy_2: number
  money_Social_Insurance: number
  money_Miscarriage: number
  money_Hospital_Stay: number
  money_Surgery: number
  money_KHHGD: number
  money_Funeral: number
  money_Difficult: number
}

export const createUnionVisitApi = (payload: CreateUnionVisitPayload) => {
  return axiosInstance.post('/union/function/UnionVisit/create', payload)
}

export const exportUnionVisitExcelApi = (data: UnionVisitData[]) => {
  return axiosInstance.post('/union/function/UnionVisit/export-excel', { data }, {
    responseType: 'blob',
  })
}

export const updateUnionVisitApi = (personSerialKey: string, payload: CreateUnionVisitPayload) => {
  return axiosInstance.put('/union/function/UnionVisit', payload)
}

export const deleteUnionVisitApi = (personSerialKey: string) => {
  return axiosInstance.delete(`/union/function/UnionVisit/${personSerialKey}`)
}

export interface UnionSituation {
  person_Name: string
  department_ID: string
  person_ID: string
  decided_Number: string
  nation_Name: string
  male: string
  female: string
  birthday: string
  position_Name: string
  position_Union: string
  date_Come_In: string
  signed_Contract_Date: string
  date_Join_Union: string
  poor: string
  nearPoor: string
  month_Year: string
}

export const searchUnionSituationApi = (year: string, type: number) => {
  return axiosInstance.post<{ success: boolean; message: string; data: UnionSituation[] }>('/union/function/UnionSituation/search', {
    year,
    type,
  })
}

export const createUnionSituationApi = (payload: { personSerialKey: string; monthYear: string; isPoor: boolean; isNearPoor: boolean }) => {
  return axiosInstance.post('/union/function/UnionSituation', payload)
}

export const updateUnionSituationApi = (payload: { personSerialKey: string; monthYear: string; isPoor: boolean; isNearPoor: boolean }) => {
  return axiosInstance.put('/union/function/UnionSituation', payload)
}

export const deleteUnionSituationApi = (personSerialKey: string, monthYear: string) => {
  return axiosInstance.delete(`/union/function/UnionSituation/${personSerialKey}/${monthYear}`)
}

export const exportUnionSituationExcelApi = (data: UnionSituation[]) => {
  return axiosInstance.post('/union/function/UnionSituation/export-excel', { data }, {
    responseType: 'blob',
  })
}

export interface UnionGoldHeartFund {
  person_Name: string
  department_Current: string
  person_ID: string
  decided_Number: string
  nation_Name: string
  male: string
  female: string
  birthday: string
  position_Name: string
  position_Union: string
  date_Come_In: string
  signed_Contract_Date: string
  date_Join_Union: string
  money_Gold: number
  month_Year: string
  remark: string
}

export const getUnionGoldHeartFundApi = (year?: string) => {
  const url = year ? `/union/function/UnionGoldHeartFund/${year}` : '/union/function/UnionGoldHeartFund'
  return axiosInstance.get<{ success: boolean; message: string; data: UnionGoldHeartFund[] }>(url)
}

export const exportUnionGoldHeartFundExcelApi = (data: UnionGoldHeartFund[]) => {
  return axiosInstance.post('/union/function/UnionGoldHeartFund/export-excel', { data }, {
    responseType: 'blob',
  })
}

export const createUnionGoldHeartFundApi = (payload: { personSerialKey: string; monthYear: string; moneyGold: number; remark: string }) => {
  return axiosInstance.post('/union/function/UnionGoldHeartFund', payload)
}

export const updateUnionGoldHeartFundApi = (payload: { personSerialKey: string; monthYear: string; moneyGold: number; remark: string }) => {
  return axiosInstance.put('/union/function/UnionGoldHeartFund', payload)
}

export const deleteUnionGoldHeartFundApi = (personSerialKey: string, monthYear: string) => {
  return axiosInstance.delete(`/union/function/UnionGoldHeartFund/${personSerialKey}/${monthYear}`)
}

export interface UnionRating {
  person_Name: string
  department_Current: string
  person_ID: string
  decided_Number: string
  nation_Name: string
  male: string
  female: string
  birthday: string
  position_Name: string
  position_Union: string
  date_Come_In: string
  signed_Contract_Date: string
  date_Join_Union: string
  t1: string
  t2: string
  t3: string
  t4: string
  t5: string
  t6: string
  t7: string
  t8: string
  t9: string
  t10: string
  t11: string
  t12: string
  total_A: number
  total_B: number
  total_C: number
  total_D: number
  total_OX: number
  total_All: number
  sogiohs: number
  songayhs: number
  soThangHS: number
}

export const getUnionRatingApi = (year?: string) => {
  const url = year ? `/union/function/UnionRating/${year}` : '/union/function/UnionRating'
  return axiosInstance.get<{ success: boolean; message: string; data: UnionRating[] }>(url)
}

export const exportUnionRatingExcelApi = (data: UnionRating[]) => {
  return axiosInstance.post('/union/function/UnionRating/export-excel', { data }, {
    responseType: 'blob',
  })
}
