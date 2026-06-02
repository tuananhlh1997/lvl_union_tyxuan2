import { axiosInstance } from '@/shared/axios'

export interface UnionChildWellStudying {
  personName: string
  personId: string
  departmentCurrent: string
  zones: string
  spouseName: string
  childName: string
  birthYear: number
  class: string
  place: string | null
  remark: string | null
  relationshipStt: number
  orderPerson?: string
  employeeCardId?: string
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

export const createUnionChildWellStudyingApi = (payload: { personSerialKey: string; relationshipStt: number; year: string; class: string; place: string; remark: string; birthYear: number }) => {
  return axiosInstance.post('/union/function/UnionChildWellStudying', payload)
}

export const updateUnionChildWellStudyingApi = (payload: { personSerialKey: string; relationshipStt: number; year: string; class: string; place: string; remark: string; birthYear: number }) => {
  return axiosInstance.put('/union/function/UnionChildWellStudying', payload)
}

export const deleteUnionChildWellStudyingApi = (payload: { personSerialKey: string; relationshipStt: number; year: string }) => {
  return axiosInstance.delete('/union/function/UnionChildWellStudying', { data: payload })
}

export const getChildInfoApi = (personSerialKey: string) => {
  return axiosInstance.get<{ success: boolean; data: Array<{ relationshipStt: number; relationshipName: string; birthYear: number }> }>(`/union/function/UnionChildWellStudying/child-info/${personSerialKey}`)
}
