import { axiosInstance } from '@/shared/axios'

export interface UnionDisciplineData {
  personId: string
  personName: string
  factory: string
  departmentId: string
  departmentOldId: string
  disciplineStartDate: string
  disciplineEndDate: string
  disciplineName: string
  reasonName: string
  disciplineContent: string
  decidedDate: string
  decidedNumber: string
  monthDecided: number
  yearDecided: number
  rowId?: string
}

export const getUnionDisciplineApi = (year: string) =>
  axiosInstance.get<{ success: boolean; message: string; data: UnionDisciplineData[] }>(
    `/union/function/UnionDiscipline/${year}`
  )

export const exportUnionDisciplineExcelApi = (data: UnionDisciplineData[]) =>
  axiosInstance.post('/union/function/UnionDiscipline/export-excel', { data }, { responseType: 'blob' })
