import { useQuery, useMutation } from '@tanstack/react-query'
import { getNationsApi, createNationApi, updateNationApi, deleteNationApi, type Nation } from './api'

export const useNations = () => {
  return useQuery({
    queryKey: ['nations'],
    queryFn: async () => {
      const res = await getNationsApi()
      return res.data?.data || []
    },
  })
}

export const useCreateNation = () => {
  return useMutation({
    mutationFn: (data: Omit<Nation, 'modified_Date'>) => createNationApi(data),
  })
}

export const useUpdateNation = () => {
  return useMutation({
    mutationFn: ({ stateSerialKey, nationSerialKey, data }: { stateSerialKey: string; nationSerialKey: string; data: Omit<Nation, 'modified_Date'> }) =>
      updateNationApi(stateSerialKey, nationSerialKey, data),
  })
}

export const useDeleteNation = () => {
  return useMutation({
    mutationFn: ({ stateSerialKey, nationSerialKey }: { stateSerialKey: string; nationSerialKey: string }) =>
      deleteNationApi(stateSerialKey, nationSerialKey),
    onError: (error) => {
      throw error
    },
  })
}
