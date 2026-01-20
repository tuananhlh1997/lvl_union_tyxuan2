import { axiosInstance } from '@/shared/axios'

export interface Recruitment {
  soThe: string
  id: string
  ngayPv: string
  ketQuaPhongVan: string
  loaiCongViec: string
  hoTen: string
  ngaySinh: string
  gioiTinh: string
  honNhan: string
  soCon: string
  cccd: string
  cmnd: string
  ngayCap: string
  noiCap: string
  diaChi: string
  queQuan: string
  hocVan: string
  chuyenMon: string | null
  ngoaiNgu: string | null
  tinHoc: string | null
  tonGiao: string
  danToc: string
  quocTich: string
  loaiDt: string
  sdt: string
  dtdd: string
  kenhTuyenDung: string
  hoTenNguoiGioiThieu: string
  soTheNguoiGioiThieu: string
  donViNguoiGioiThieu: string
  nguyenVong: string
  trangThai: string
  tayNghe: string
  phongVanKhac: string
  ketQuaHoSo: string
  noiDungBoSung: string
  ngayHenPhongVan: string | null
  ngayDiLamChinhThuc: string | null
  ghiChu: string
  ngayTao: string
  thangTao: string
  namTao: string
  tinhQQ: string
  huyenQQ: string
  xaQQ: string
  soNha: string
  tinhTT: string
  huyenTT: string
  xaTT: string
  tinhTT_Moi: string
  xaTT_Moi: string
  tinhQQ_Moi: string
  xaQQ_Moi: string
  confirm: boolean
  daChuyen: boolean
}

export interface RecruitmentRequest {
  fromDate: string
  toDate: string
}

export interface PersonWorkingResponse {
  person_ID: string
  person_Name: string
  date_Come_In: string
  department_Current: string
}

export const getRecruitmentsApi = (request: RecruitmentRequest) =>
  axiosInstance.post<{ success: boolean; message: string; messageVi: string; data: Recruitment[] }>('/person/person/Recruitment', request)

export const checkPersonWorkingApi = (cccd: string) => {
  return axiosInstance.post<{ success: boolean; message: string; messageVi: string; data: PersonWorkingResponse[] }>('/Common/check-person-working', { cccd, id: '' })
}

export const checkBlacklistApi = (cccd: string) => {
  return axiosInstance.post<{ success: boolean; message: string; messageVi: string; data: boolean }>('/Common/check-blacklist', { cccd, id: '' })
}

export interface AddressMappingResponse {
  province_ID_NEW: string
  ward_ID_NEW: string
}

export const getAddressMappingApi = (provinceId: string, districtId: string, wardId: string) => {
  return axiosInstance.post<{ success: boolean; message: string; messageVi: string; data: AddressMappingResponse }>('/common/address-mapping', {
    provinceId,
    districtId,
    wardId
  })
}

export interface WorkHistoryResponse {
  person_Serial_Key: string
  job_Name: string
  department_Old_ID: string
  date_Come_In: string
  date_Work_End: string
}

export const getWorkHistoryApi = (cccd: string, id?: string) => {
  return axiosInstance.post<{ success: boolean; message: string; messageVi: string; data: WorkHistoryResponse[] }>('/Common/work-history', { cccd, id: id || '' })
}

export interface PersonInfoResponse {
  person_ID: string
  person_Name: string
  date_Come_In: string
  gender: boolean
  department_Current: string
  department_Old_ID: string
  job_ID: string
  position_ID: string
  person_Status: string
}

export const getPersonByIdApi = (personId: string) => {
  return axiosInstance.get<{ success: boolean; message: string; messageVi: string; data: PersonInfoResponse }>(`/Common/person/${personId}`)
}

export interface CreateRecruitmentRequest {
  person_Name: string
  birthday: string | null
  interview_Day: string | null
  working_Status: boolean
  job_ID: string
  position_ID: string
  gender: boolean
  marriage: string
  number_Children: string
  cccd: string
  cmnd: string
  date_Range: string | null
  iD_Place: string
  home_Address: string
  provinces_ID_QQ: string
  district_ID_QQ: string
  ward_ID_QQ: string
  address_Live: string
  number_House: string
  provinces_ID_TT: string
  district_ID_TT: string
  ward_ID_TT: string
  education: string
  specialize: string
  language: string
  computer_Skill: string
  religion: string
  nation: string
  nationality: string
  type_Phone: string
  phone: string
  mobile_Phone: string
  recruitment_Channel: string
  presenter: string
  presenter_ID: string
  presenter_Department: string
  wish: string
  is_First_Time: boolean
  is_Skill_Test: boolean
  another_Interview: string
  is_Job_Application: boolean
  additional_Content: string
  interview_Result: string
  interview_Appointment_Date: string | null
  official_Working: string | null
  remark: string
  create_User: string
  provinces_ID_QQ_NEW: string
  ward_ID_QQ_NEW: string
  provinces_ID_TT_NEW: string
  ward_ID_TT_NEW: string
}

export const createRecruitmentApi = (data: CreateRecruitmentRequest) => {
  return axiosInstance.post<{ success: boolean; message: string; messageVi: string; data: string | Recruitment }>('/person/person/Recruitment/create', data)
}

export const updateRecruitmentApi = (id: string, data: CreateRecruitmentRequest) => {
  return axiosInstance.put<{ success: boolean; message: string; messageVi: string; data: string | Recruitment }>(`/person/person/Recruitment/${id}`, data)
}

export const deleteRecruitmentApi = (id: string) => {
  return axiosInstance.delete<{ success: boolean; message: string; messageVi: string }>(`/person/person/Recruitment/${id}`)
}

export const confirmRecruitmentApi = (id: string, isConfirmed: boolean) => {
  return axiosInstance.put<{ success: boolean; message: string; messageVi: string }>(`/person/person/Recruitment/${id}/confirm`, { isConfirmed })
}

export interface ConfirmRecruitmentsBulkResponse {
  success: boolean
  message: string
  messageVi: string
  data: {
    confirmed: number
    skipped: number
    failed: number
  }
}

export const confirmRecruitmentsBulkApi = (ids: string[]) => {
  return axiosInstance.put<ConfirmRecruitmentsBulkResponse>('/person/person/Recruitment/confirm-bulk', { ids })
}

export const transferRecruitmentApi = (id: string) => {
  return axiosInstance.put<{ success: boolean; message: string; messageVi: string; data: any }>(`/person/person/Recruitment/${id}/transfer`)
}