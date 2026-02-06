import { useQuery, useMutation } from '@tanstack/react-query'
import { getReligionsApi, createReligionApi, updateReligionApi, deleteReligionApi, type Religion } from './api'

export const useReligions = () => {
  return useQuery({
    queryKey: ['religions'],
    queryFn: async () => {
      const res = await getReligionsApi()
      return res.data?.data || []
    },
  })
}

export const useCreateReligion = () => {
  return useMutation({
    mutationFn: (data: Omit<Religion, 'modified_Date' | 'isActive'>) => createReligionApi(data),
  })
}

export const useUpdateReligion = () => {
  return useMutation({
    mutationFn: ({ religionKey, data }: { religionKey: string; data: Omit<Religion, 'modified_Date' | 'isActive'> }) =>
      updateReligionApi(religionKey, data),
  })
}

export const useDeleteReligion = () => {
  return useMutation({
    mutationFn: (religionKey: string) => deleteReligionApi(religionKey),
    onError: (error) => {
      throw error
    },
  })
}
