import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { getBlacklistApi, addBlacklistApi, deleteBlacklistApi, type AddBlacklistRequest } from './api'

export const useBlacklist = (enabled: boolean = false) => {
  return useQuery({
    queryKey: ['blacklist'],
    queryFn: async () => {
      const response = await getBlacklistApi()
      return response.data.data
    },
    enabled,
    staleTime: 5 * 60 * 1000,
    gcTime: 10 * 60 * 1000,
    refetchOnWindowFocus: false,
    refetchOnMount: false
  })
}

export const useAddBlacklist = () => {
  return useMutation({
    mutationFn: (data: AddBlacklistRequest) => addBlacklistApi(data)
  })
}

export const useDeleteBlacklist = () => {
  return useMutation({
    mutationFn: (personSerialKey: string) => deleteBlacklistApi(personSerialKey)
  })
}
