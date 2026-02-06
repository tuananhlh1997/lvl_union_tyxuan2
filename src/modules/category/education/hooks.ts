import { useQuery, useMutation } from '@tanstack/react-query'
import { getEducationsApi, createEducationApi, updateEducationApi, deleteEducationApi, type Education } from './api'

export const useEducations = () => {
  return useQuery({
    queryKey: ['educations'],
    queryFn: async () => {
      const res = await getEducationsApi()
      return res.data?.data || []
    },
  })
}

// Không invalidateQueries - parent component sẽ xử lý optimistic update
export const useCreateEducation = () => {
  return useMutation({
    mutationFn: (data: Omit<Education, 'modified_Date'>) => createEducationApi(data),
  })
}

// Không invalidateQueries - parent component sẽ xử lý optimistic update
export const useUpdateEducation = () => {
  return useMutation({
    mutationFn: ({ educationId, data }: { educationId: string; data: Omit<Education, 'modified_Date'> }) =>
      updateEducationApi(educationId, data),
  })
}

// Không invalidateQueries - parent component sẽ xử lý optimistic update
export const useDeleteEducation = () => {
  return useMutation({
    mutationFn: (educationId: string) => deleteEducationApi(educationId),
    onError: (error) => {
      throw error
    },
  })
}
