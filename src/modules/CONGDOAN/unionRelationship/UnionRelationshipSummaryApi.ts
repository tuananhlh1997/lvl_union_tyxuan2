import { axiosInstance } from '@/shared/axios'

export interface UnionRelationshipSummary {
  personName: string
  personId: string
  departmentCurrent: string
  spouseName: string
  homieId: string
  childName: string
  birthYear: number
  remark: string | null
}

export const getUnionRelationshipSummaryApi = (startYear: number, endYear: number) =>
  axiosInstance.get<{ success: boolean; message: string; messageVi: string; data: UnionRelationshipSummary[] }>(
    `/union/function/UnionRelationship/summary/${startYear}/${endYear}`
  )
