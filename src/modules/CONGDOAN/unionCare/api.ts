import { axiosInstance } from '@/shared/axios'

export interface UnionVisitData {
  personSerialKey: string
  leaderFullName: string | null
  leaderEmployeeId: string | null
  leaderDepartment: string | null
  personName: string
  personId: string
  departmentCurrent: string
  dateVisit: string
  bankNumber: string
  moneyMarried: number
  moneyPregnancy1: number
  moneyPregnancy2: number
  moneySocialInsurance: number
  moneyMiscarriage: number
  moneyHospitalStay: number
  moneySurgery: number
  moneyKhhgd: number
  moneyFuneral: number
  moneyDifficult: number
  total: number
  signed: string
  decidedNumber?: string
  nationName?: string
  male?: string
  female?: string
  birthday?: string
  positionName?: string
  positionUnion?: string
  dateComeIn?: string
  signedContractDate?: string
  dateJoinUnion?: string
}

export interface Employee {
  personId: string
  personName: string
  personSerialKey: string
  departmentCurrent: string
}

export interface PersonDetail {
  personId: string
  personName: string
  departmentCurrent: string
}

export interface UnionMemberDetail {
  personId: string
  personName: string
  departmentCurrent: string
  decidedNumber: string
  positionUnion: string
  dateJoinUnion: string
  dateComeIn: string
  dateWorkEnd: string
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
  moneyMarried: number
  moneyPregnancy1: number
  moneyPregnancy2: number
  moneySocialInsurance: number
  moneyMiscarriage: number
  moneyHospitalStay: number
  moneySurgery: number
  moneyKhhgd: number
  moneyFuneral: number
  moneyDifficult: number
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
  personName: string
  departmentId: string
  personId: string
  decidedNumber: string
  nationName: string
  male: string
  female: string
  birthday: string
  positionName: string
  positionUnion: string
  dateComeIn: string
  signedContractDate: string
  dateJoinUnion: string
  poor: string
  nearPoor: string
  monthYear: string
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
  personName: string
  departmentCurrent: string
  personId: string
  decidedNumber: string
  nationName: string
  male: string
  female: string
  birthday: string
  positionName: string
  positionUnion: string
  dateComeIn: string
  signedContractDate: string
  dateJoinUnion: string
  moneyGold: number
  monthYear: string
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
  personName: string
  departmentCurrent: string
  personId: string
  decidedNumber: string
  nationName: string
  male: string
  female: string
  birthday: string
  positionName: string
  positionUnion: string
  dateComeIn: string
  signedContractDate: string
  dateJoinUnion: string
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
  totalA: number
  totalB: number
  totalC: number
  totalD: number
  totalOx: number
  totalAll: number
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
