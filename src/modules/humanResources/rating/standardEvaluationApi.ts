import { axiosInstance } from '@/shared/axios'

export interface StandardEvaluation {
  department_id: string
  person_name: string
  person_id: string
  date_come_in: string
  sum_rating_a: string
  sum_rating_b: string
  sum_rating_c: string
  sum_rating_d: string
  sum_rating_hs: string
  sum_rating_ox: string
}

export const getStandardEvaluationApi = (year: number, typeStandard: string) =>
  axiosInstance.post<{ success: boolean; message: string; messageVi: string; data: StandardEvaluation[] }>(
    '/Person/Rating/DataStandardEvaluation',
    { year: String(year), type_standard: typeStandard }
  )

export const getTypeStandardsApi = () =>
  axiosInstance.get<{ success: boolean; message: string; messageVi: string; data: string[] }>(
    '/Person/Rating/DataStandardEvaluation/type_standard'
  )

export const exportStandardEvaluationExcel = (data: any[]) =>
  axiosInstance.post('/Person/Rating/DataStandardEvaluation/export-excel', { data }, {
    responseType: 'blob',
  })

export const getStandardEvaluationReportApi = (year: number, typeStandard: string) =>
  axiosInstance.post<{ success: boolean; message: string; messageVi: string; data: any[] }>(
    '/Person/Rating/DataStandardEvaluation/report',
    { year, type_standard: typeStandard }
  )
