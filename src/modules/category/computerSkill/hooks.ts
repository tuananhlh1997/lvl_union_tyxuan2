import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { getComputerSkillsApi, createComputerSkillApi, updateComputerSkillApi, deleteComputerSkillApi, exportComputerSkillsExcelApi, type ComputerSkill } from './api'

export const useComputerSkills = () => {
  return useQuery({
    queryKey: ['computerSkills'],
    queryFn: async () => {
      const res = await getComputerSkillsApi()
      return res.data?.data || []
    },
  })
}

export const useCreateComputerSkill = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (data: Omit<ComputerSkill, 'modified_Date'>) => createComputerSkillApi(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['computerSkills'] })
    },
  })
}

export const useUpdateComputerSkill = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ computerSkillId, data }: { computerSkillId: string; data: Omit<ComputerSkill, 'modified_Date'> }) =>
      updateComputerSkillApi(computerSkillId, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['computerSkills'] })
    },
  })
}

export const useDeleteComputerSkill = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (computerSkillId: string) => deleteComputerSkillApi(computerSkillId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['computerSkills'] })
    },
    onError: (error) => {
      throw error
    },
  })
}

export const useExportComputerSkillsExcel = () => {
  return useMutation({
    mutationFn: async (data: Array<{ computer_Skill_ID: string; computer_Skill_Name: string; remark: string | null }>) => {
      const res = await exportComputerSkillsExcelApi(data)
      const blob = res.data as Blob
      const url = window.URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = url
      const timestamp = new Date().toISOString().slice(0, 10)
      link.download = `TrinhDoTinHoc_${timestamp}.xlsx`
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
      window.URL.revokeObjectURL(url)
    },
  })
}
