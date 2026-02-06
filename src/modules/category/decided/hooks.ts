import { useQuery, useMutation } from '@tanstack/react-query'
import { getDecidedsApi, createDecidedApi, updateDecidedApi, deleteDecidedApi, type Decided } from './api'

export const useDecideds = () => {
  return useQuery({
    queryKey: ['decideds'],
    queryFn: async () => {
      const res = await getDecidedsApi()
      return res.data?.data || []
    },
  })
}

// Optimistic updates handled in components
export const useCreateDecided = () => {
  return useMutation({
    mutationFn: (data: Omit<Decided, 'modified_Date'>) => createDecidedApi(data),
  })
}

export const useUpdateDecided = () => {
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: Omit<Decided, 'modified_Date'> }) => updateDecidedApi(id, data),
  })
}

export const useDeleteDecided = () => {
  return useMutation({
    mutationFn: (id: string) => deleteDecidedApi(id),
    onError: (error) => {
      throw error // Let component handle error
    },
  })
}
