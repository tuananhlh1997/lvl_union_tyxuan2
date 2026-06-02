import { axiosInstance } from '@/shared/axios'

export interface UnionMember {
  personName: string
  departmentCurrent: string
  departmentOldId: string
  personId: string
  decidedNumber: string
  nationName: string
  religionName: string
  genderMale: string
  genderFemale: string
  birthday: string
  homeAddress: string
  id: string
  cccd: string
  idDay: string
  provincesName: string
  bankNumber: string
  mobilephoneNumber: string
  positionName: string
  education: string
  qualificationName: string | null
  politicalLevel: string
  appointmentDate: string | null
  dateComeIn: string
  signContractDate: string
  contractName: string
  dateJoinUnion: string | null
  moveTo: string | null
  moveAway: string | null
  isRetired: boolean
  retiredDate: string | null
  reason: string | null
  unionCard: string | null
  partyCard: string | null
  dateJoinParty: string | null
  placeJoinUnion: string | null
  placeJoinParty: string | null
  positionUnion: string | null
  partyPosition: string | null
  remark: string | null
  personStatus: string | null
}

export const getUnionMembersApi = () =>
  axiosInstance.get<{ success: boolean; message: string; messageVi: string; data: UnionMember[] }>('/union/function/UnionMember')

export const getNonMembersApi = () =>
  axiosInstance.get<{ success: boolean; message: string; messageVi: string; data: UnionMember[] }>('/union/function/UnionMember/non-members')

export const getJoinedMembersApi = () =>
  axiosInstance.get<{ success: boolean; message: string; messageVi: string; data: UnionMember[] }>('/union/function/UnionMember/joined-members')

export const getUnionMembersByDateApi = (startDate: string, endDate: string) =>
  axiosInstance.post<{ success: boolean; message: string; messageVi: string; data: UnionMember[] }>('/union/function/UnionMember/by-date', { startDate, endDate })

export const createUnionMemberApi = (data: Partial<UnionMember>) =>
  axiosInstance.post('/union/function/UnionMember', data)

export const updateUnionMemberApi = (data: Partial<UnionMember> & { personId: string }) => {
  const backendPayload = {
    personSerialKey: data.personId,
    dateJoinUnion: data.dateJoinUnion,
    decidedNumber: data.decidedNumber,
    appointmentDate: data.appointmentDate,
    politicalLevel: data.politicalLevel,
    moveTo: data.moveTo,
    moveAway: data.moveAway,
    positionUnion: data.positionUnion,
    unionCard: data.unionCard,
    placeJoinUnion: data.placeJoinUnion,
    partyPosition: data.partyPosition,
    partyCard: data.partyCard,
    dateJoinParty: data.dateJoinParty,
    placeJoinParty: data.placeJoinParty,
    remark: data.remark
  }
  return axiosInstance.put('/union/function/UnionMember', backendPayload)
}

export const deleteUnionMemberApi = (personId: string) =>
  axiosInstance.delete(`/union/function/UnionMember/${personId}`)

export const exportUnionMembersExcelApi = (data: UnionMember[]) =>
  axiosInstance.post('/union/function/UnionMember/export-excel',
    { data },
    { responseType: 'blob', timeout: 300000 }
  )
