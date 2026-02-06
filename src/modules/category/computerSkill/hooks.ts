import { useQuery, useMutation } from '@tanstack/react-query'
import { getComputerSkillsApi, createComputerSkillApi, updateComputerSkillApi, deleteComputerSkillApi, type ComputerSkill } from './api'

export const useComputerSkills = () => {
  return useQuery({
    queryKey: ['computerSkills'],
    queryFn: async () => {
      const res = await getComputerSkillsApi()
      return res.data?.data || []
    },
  })
}

// Không invalidateQueries - parent component sẽ xử lý optimistic update
export const useCreateComputerSkill = () => {
  return useMutation({
    mutationFn: (data: Omit<ComputerSkill, 'modified_Date'>) => createComputerSkillApi(data),
  })
}

// Không invalidateQueries - parent component sẽ xử lý optimistic update
export const useUpdateComputerSkill = () => {
  return useMutation({
    mutationFn: ({ computerSkillId, data }: { computerSkillId: string; data: Omit<ComputerSkill, 'modified_Date'> }) =>
      updateComputerSkillApi(computerSkillId, data),
  })
}

// Không invalidateQueries - parent component sẽ xử lý optimistic update
export const useDeleteComputerSkill = () => {
  return useMutation({
    mutationFn: (computerSkillId: string) => deleteComputerSkillApi(computerSkillId),
    onError: (error) => {
      throw error
    },
  })
}
