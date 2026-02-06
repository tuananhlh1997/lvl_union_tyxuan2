import { axiosInstance } from '@/shared/axios'

export interface UnionDisciplineData {
  person_ID: string
  person_Name: string
  factory: string
  department_ID: string
  department_Old_ID: string
  discipline_Start_Date: string
  discipline_End_Date: string
  discipline_Name: string
  reason_Name: string
  discipline_Content: string
  decided_Date: string
  decided_Number: string
  month_Decided: number
  year_Decided: number
}

export const getUnionDisciplineApi = (year: string) =>
  axiosInstance.get<{ success: boolean; message: string; data: UnionDisciplineData[] }>(
    `/union/function/UnionDiscipline/${year}`
  )

export const exportUnionDisciplineExcelApi = (data: UnionDisciplineData[]) =>
  axiosInstance.post('/union/function/UnionDiscipline/export-excel', { data }, { responseType: 'blob' })
