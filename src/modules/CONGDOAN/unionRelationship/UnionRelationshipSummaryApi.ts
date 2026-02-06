import { axiosInstance } from '@/shared/axios'

export interface UnionRelationshipSummary {
  person_Name: string
  person_ID: string
  department_Current: string
  tenChongVo: string
  homie_ID: string
  tenCon: string
  namSinh: number
  remark: string | null
}

export const getUnionRelationshipSummaryApi = (startYear: number, endYear: number) =>
  axiosInstance.get<{ success: boolean; message: string; messageVi: string; data: UnionRelationshipSummary[] }>(
    `/union/function/UnionRelationship/summary/${startYear}/${endYear}`
  )
