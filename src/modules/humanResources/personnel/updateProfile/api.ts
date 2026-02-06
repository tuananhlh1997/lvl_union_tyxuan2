import { axiosInstance } from '@/shared/axios'

export interface DataPerson {
  person_ID: string
  person_Name?: string
  dV_MA?: string
  dV_MA_?: string
  nV_MATU?: string
  nV_GIOITINH: boolean
  nV_NGAYSINH?: string
  age: number
  nV_NOISINH?: string
  nV_DIACHI?: string
  tT_MA?: string
  qT_MA?: string
  dT_MA?: string
  tG_MA?: string
  nV_THUONGTRU?: string
  nV_HONNHAN?: string
  nV_SOCON?: number
  noidungbs?: string
  nV_CMND?: string
  nV_DINHDANH?: string
  cccd?: string
  nV_NGAYCAP?: string
  nV_NOICAP?: string
  nV_DTNHARIENG?: string
  nV_DTDIDONG?: string
  nV_NGAYVAO?: string
  hV_MA?: string
  tH_MA?: string
  nN_MA?: string
  cV_TEN?: string
  cvU_MA?: string
  nV_NGAYBONHIEM?: string
  cM_MA?: string
  nV_CONGDOAN: boolean
  nV_NGAYVAOCD?: string
  nV_THOIVIEC: boolean
  nV_NGAYTV?: string
  nV_NGAYKHD?: string
  qH_MA?: string
  ltV_MA?: string
  hD_LUONGCB?: number
  nV_DAKYHDLD?: boolean
  bshs?: string
  dangvien?: boolean
  ngayvaodang?: string
  noicongtac?: string
  tnvn?: string
  trinhdo?: string
  cV_MA?: string
  contract_Serial_key?: string
  contract_Name?: string
  type_Quit?: string
  reason?: string
  tax_Code?: string
  bank_Number?: string
  is_Year_Born: boolean
  nV_NGAYSINHTT?: string
  provinces_ID_QQ?: string
  district_ID_QQ?: string
  ward_ID_QQ?: string
  provinces_ID?: string
  district_ID?: string
  ward_ID?: string
  numberHouse?: string
  quequaN_MOI?: string
  thuongtrU_MOI?: string
  health_Examination_Place_ID?: string
  provinces_ID_F?: string
  ward_ID_F?: string
  provinces_ID_QQ_F?: string
  ward_ID_QQ_F?: string
  numberHouse_F?: string
  loaidienthoai_MA?: string
  loaidienthoaI_MA?: string
  khu?: string
}

export type SearchType = 'person' | 'department' | 'cccd' | 'cmnd' | 'identification'

export interface SearchRequest {
  type: SearchType
  value: string
}

export const getDataPersonsApi = () =>
  axiosInstance.get<{ success: boolean; message: string; messageVi: string; data: DataPerson[] }>('/person/person/DataPerson')

export const searchDataPersonApi = (searchRequest: SearchRequest) =>
  axiosInstance.post<{ success: boolean; message: string; messageVi: string; data: DataPerson }>('/person/person/DataPerson/detail', searchRequest)

export const searchDataPersonZoneAApi = (searchRequest: SearchRequest) =>
  axiosInstance.post<{ success: boolean; message: string; messageVi: string; data: DataPerson }>('/person/person/DataPerson/detail-ZoneA', searchRequest)

export const createDataPersonApi = (data: Partial<DataPerson>) =>
  axiosInstance.post('/person/person/DataPerson', data)

export const updateDataPersonApi = (personId: string, data: Partial<DataPerson>) =>
  axiosInstance.put(`/person/person/DataPerson/${personId}`, data)

export const deleteDataPersonApi = (personId: string) =>
  axiosInstance.delete(`/person/person/DataPerson/${personId}`)

export interface ExportExcelRequest {
  zones: string
  type: 'all' | 'quit' | 'work'
}

export const exportDataPersonsExcelApi = (request: ExportExcelRequest) =>
  axiosInstance.post('/person/person/DataPerson/export-excel', request, { responseType: 'blob' })

export const checkBlacklistApi = (idNumber: string) =>
  axiosInstance.post<{ success: boolean; message: string; messageVi: string; data: boolean }>('/Common/check-blacklist', { idValue: idNumber })

export const checkGenderApi = (data: { dateBorn: string; cccd: string; gender: boolean }) =>
  axiosInstance.post<{ success: boolean; message: string; messageVi: string; data: any }>('/Common/check-gender', data)

export const getServerTimeApi = () =>
  axiosInstance.get<{ success: boolean; message: string; messageVi: string; data: string }>('/Common/server-time')


export const checkMonthsSinceQuitApi = (idNumber: string) =>
  axiosInstance.get<{ success: boolean; message: string; messageVi: string; data: number }>(`/person/person/DataPerson/months-since-quit/${idNumber}`)

