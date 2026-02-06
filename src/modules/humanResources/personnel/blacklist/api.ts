import { axiosInstance } from '@/shared/axios'

export interface BlacklistPerson {
  nV_MA: string
  nV_TEN: string
  dV_MA: string
  dV_MA_: string
  nV_GIOITINH: boolean
  age: number
  nV_NOISINH: string
  nV_DIACHI: string
  tT_MA: string
  qT_MA: string
  dT_MA: string
  tG_MA: string
  nV_THUONGTRU: string
  nV_HONNHAN: string
  nV_SOCON: number
  noidungbs: string
  nV_CMND: string
  nV_DINHDANH: string
  cccd: string
  nV_NGAYCAPCMND: string
  nV_NOICAPCMND: string
  nV_DTNHARIENG: string
  nV_DTDIDONG: string
  nV_NGAYVAO: string
  tungay: string
  denngay: string
  hV_MA: string
  tH_MA: string
  nN_MA: string
  cV_TEN: string
  cvU_MA: string
  nV_NGAYBONHIEM: string
  cM_MA: string
  nV_CONGDOAN: boolean
  nV_NGAYVAOCD: string
  nV_THOIVIEC: string
  nV_NGAYTV: string
  nV_NGAYKHD: string
  qH_MA: string
  ltV_MA: string
  hD_LUONGCB: number
  nV_DAKYHDLD: boolean
  bshs: number
  dangvien: boolean
  ngayvaodang: string
  noicongtac: string
  tnvn: string
  trinhdo: string
  cV_MA: string
  contract_Serial_key: string
  contract_Name: string
  type_Quit: string
  reason: string
  chK_DOANVIEN: string
  tax_Code: string
  bank_Number: string
  is_Year_Born: boolean
  nV_NGAYSINHTT: string
  provinces_ID_QQ: string
  district_ID_QQ: string
  ward_ID_QQ: string
  provinces_ID: string
  district_ID: string
  ward_ID: string
  numberHouse: string
  remark: string
  modified_Date: string
  image: string
}

export interface PersonInfo {
  person_Serial_Key: string
  person_Name: string
  id: string
  cccd: string
  department_Old_ID: string
  date_Quit_Company: string
  remark: string
  tt: string
  image: string
}

export interface AddBlacklistRequest {
  remark: string
  person_Serial_Key: string
}

export const getBlacklistApi = () =>
  axiosInstance.get<{ success: boolean; message: string; messageVi: string; data: BlacklistPerson[] }>('/Person/Person/DataBlackList/list-b')

// Sửa lại để nhận array thay vì single object
export const getPersonInfoApi = (personSerialKey: string) =>
  axiosInstance.get<{ success: boolean; message: string; messageVi: string; data: PersonInfo[] }>(`/Person/Person/DataBlackList/by-person/${personSerialKey}`)

export const addBlacklistApi = (data: AddBlacklistRequest) =>
  axiosInstance.post<{ success: boolean; message: string; messageVi: string }>('/Person/Person/DataBlackList', data)

export const deleteBlacklistApi = (personSerialKey: string) =>
  axiosInstance.delete<{ success: boolean; message: string; messageVi: string }>(`/Person/Person/DataBlackList/${personSerialKey}`)
