import { useQuery, useMutation } from '@tanstack/react-query'
import { getFactorsInjuryApi, createFactorInjuryApi, updateFactorInjuryApi, deleteFactorInjuryApi, type FactorInjury } from './factorInjuryApi'

export const useFactorsInjury = () => {
  return useQuery({
    queryKey: ['factorsInjury'],
    queryFn: async () => {
      const response = await getFactorsInjuryApi()
      return response.data?.data || []
    },
  })
}

// Không invalidateQueries - parent component sẽ xử lý optimistic update
export const useCreateFactorInjury = () => {
  return useMutation({
    mutationFn: createFactorInjuryApi,
  })
}

// Không invalidateQueries - parent component sẽ xử lý optimistic update
export const useUpdateFactorInjury = () => {
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: Omit<FactorInjury, 'modified_Date'> }) => updateFactorInjuryApi(id, data),
  })
}

// Không invalidateQueries - parent component sẽ xử lý optimistic update
export const useDeleteFactorInjury = () => {
  return useMutation({
    mutationFn: deleteFactorInjuryApi,
    onError: (error) => {
      throw error
    },
  })
}
