import { axiosInstance } from '@/shared/axios'

export interface UnionChildWellStudying {
  stt: number
  person_Name: string
  person_ID: string
  department_Current: string
  zones: string
  tenChongVo: string
  sothe: string
  tenCon: string
  namSinh: number
  lop: string
  noiHoc: string | null
  remark: string | null
  relationship_STT: number
}

export const getUnionChildWellStudyingApi = (year?: string) => {
  const url = year ? `/union/function/UnionChildWellStudying/${year}` : '/union/function/UnionChildWellStudying'
  return axiosInstance.get<{ success: boolean; message: string; data: UnionChildWellStudying[] }>(url)
}

export const exportUnionChildWellStudyingExcelApi = (data: UnionChildWellStudying[]) => {
  return axiosInstance.post('/union/function/UnionChildWellStudying/export-excel', { data }, {
    responseType: 'blob',
  })
}

export const createUnionChildWellStudyingApi = (payload: { person_Serial_Key: string; relationship_STT: number; year: string; class: string; place: string; remark: string; namSinh: number }) => {
  return axiosInstance.post('/union/function/UnionChildWellStudying', payload)
}

export const updateUnionChildWellStudyingApi = (payload: { person_Serial_Key: string; relationship_STT: number; year: string; class: string; place: string; remark: string; namSinh: number }) => {
  return axiosInstance.put('/union/function/UnionChildWellStudying', payload)
}

export const deleteUnionChildWellStudyingApi = (payload: { person_Serial_Key: string; relationship_STT: number; year: string }) => {
  return axiosInstance.delete('/union/function/UnionChildWellStudying', { data: payload })
}

export const getChildInfoApi = (personSerialKey: string) => {
  return axiosInstance.get<{ success: boolean; data: Array<{ relationship_STT: number; relationship_Name: string }> }>(`/union/function/UnionChildWellStudying/child-info/${personSerialKey}`)
}
