import { axiosInstance } from '@/shared/axios'

export interface UnionMidAutumnSupport {
  personName: string
  personId: string
  departmentCurrent: string
  spouseName: string
  homieId: string
  childName: string
  birthYear: number
  money: number | null
  relationshipStt: number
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

export const createUnionMidAutumnSupportApi = (payload: { personSerialKey: string; relationshipStt: number; year: number; money: number }) => {
  return axiosInstance.post('/union/function/UnionMidAutumnSupport', payload)
}

export const deleteUnionMidAutumnSupportApi = (personSerialKey: string, relationshipStt: number, year: number) => {
  return axiosInstance.delete(`/union/function/UnionMidAutumnSupport/${personSerialKey}/${relationshipStt}/${year}`)
}

export const getChildInfoApi = (personSerialKey: string) => {
  return axiosInstance.get<{ success: boolean; data: Array<{ relationshipStt: number; relationshipName: string }> }>(`/union/function/UnionMidAutumnSupport/child-info/${personSerialKey}`)
}
