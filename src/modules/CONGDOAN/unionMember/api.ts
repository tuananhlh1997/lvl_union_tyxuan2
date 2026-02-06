import { axiosInstance } from '@/shared/axios'

export interface UnionMember {
  person_Name: string
  department_Current: string
  department_Old_ID: string
  person_ID: string
  decided_Number: string
  nation_Name: string
  religion_Name: string
  nam: string
  nu: string
  birthday: string
  home_Address: string
  id: string
  cccd: string
  iD_Day: string
  provinces_Name: string
  bank_Number: string
  mobilephone_Number: string
  position_Name: string
  education: string
  qualification_Name: string | null
  political_Level: string
  appoinment_Date: string | null
  date_Come_In: string
  sign_Contract_Date_: string
  contract_Name: string
  ngayVaoDoan: string
  chuyenDen: string
  chuyenDi: string
  thoiViec: boolean
  ngayThoiViec: string | null
  reason: string | null
  theDoan: string
  theDang: string
  ngayVaoDang: string | null
  noiVaoDoan: string
  noiVaoDang: string
  chucVuDoan: string
  chucVuDang: string
  remark: string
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

export const updateUnionMemberApi = (data: Partial<UnionMember>) =>
  axiosInstance.put('/union/function/UnionMember', data)

export const deleteUnionMemberApi = (personId: string) =>
  axiosInstance.delete(`/union/function/UnionMember/${personId}`)

export const exportUnionMembersExcelApi = (data: UnionMember[]) =>
  axiosInstance.post('/union/function/UnionMember/export-excel', 
    { data }, 
    { responseType: 'blob', timeout: 300000 }
  )
