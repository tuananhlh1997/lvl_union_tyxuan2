import { axiosInstance } from '@/shared/axios'

export interface ComputerSkill {
  computer_Skill_ID: string
  computer_Skill_Name: string
  remark: string | null
  user_serial_Key: string
  modified_Date: string
}

export const getComputerSkillsApi = () =>
  axiosInstance.get<{ success: boolean; message: string; messageVi: string; data: ComputerSkill[] }>('/category/ComputerSkill')

export const createComputerSkillApi = (data: Omit<ComputerSkill, 'modified_Date'>) =>
  axiosInstance.post('/category/ComputerSkill', data)

export const updateComputerSkillApi = (computerSkillId: string, data: Omit<ComputerSkill, 'modified_Date'>) =>
  axiosInstance.put(`/category/ComputerSkill/${computerSkillId}`, data)

export const deleteComputerSkillApi = (computerSkillId: string) =>
  axiosInstance.delete(`/category/ComputerSkill/${computerSkillId}`)

export const exportComputerSkillsExcelApi = (data: Array<{ computer_Skill_ID: string; computer_Skill_Name: string; remark: string | null }>) =>
  axiosInstance.post('/category/ComputerSkill/export-excel', { data }, { responseType: 'blob' })
