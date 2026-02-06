import { axiosInstance } from '@/shared/axios'

export interface UnionMidAutumnSupport {
  person_Name: string
  person_ID: string
  department_Current: string
  tenChongVo: string
  homie_ID: string
  tenCon: string
  namsinh: number
  money: number | null
  relationship_STT: number
}

export const getUnionMidAutumnSupportApi = (year?: string) => {
  const url = year ? `/union/function/UnionMidAutumnSupport/${year}` : '/union/function/UnionMidAutumnSupport'
  return axiosInstance.get<{ success: boolean; message: string; data: UnionMidAutumnSupport[] }>(url)
}

export const exportUnionMidAutumnSupportExcelApi = (data: UnionMidAutumnSupport[]) => {
  return axiosInstance.post('/union/function/UnionMidAutumnSupport/export-excel', { data }, {
    responseType: 'blob',
  })
}

export const createUnionMidAutumnSupportApi = (payload: { personSerialKey: string; relationshipSTT: number; year: number; money: number }) => {
  return axiosInstance.post('/union/function/UnionMidAutumnSupport', payload)
}



export const deleteUnionMidAutumnSupportApi = (personSerialKey: string, relationshipSTT: number, year: number) => {
  return axiosInstance.delete(`/union/function/UnionMidAutumnSupport/${personSerialKey}/${relationshipSTT}/${year}`)
}

export const getChildInfoApi = (personSerialKey: string) => {
  return axiosInstance.get<{ success: boolean; data: Array<{ relationship_STT: number; relationship_Name: string }> }>(`/union/function/UnionMidAutumnSupport/child-info/${personSerialKey}`)
}
