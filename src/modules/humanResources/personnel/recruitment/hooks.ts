import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { getRecruitmentsApi, deleteRecruitmentApi, confirmRecruitmentApi, confirmRecruitmentsBulkApi, transferRecruitmentApi, type RecruitmentRequest } from './api'

export const useRecruitments = (request: RecruitmentRequest) => {
  return useQuery({
    queryKey: ['recruitments', request],
    queryFn: async () => {
      const response = await getRecruitmentsApi(request)
      return response.data.data
    },
    enabled: !!request.fromDate && !!request.toDate,
    staleTime: 5 * 60 * 1000, // 5 phút
    gcTime: 10 * 60 * 1000, // 10 phút (trước đây là cacheTime)
    refetchOnWindowFocus: false,
    refetchOnMount: false
  })
}

export const useDeleteRecruitment = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => deleteRecruitmentApi(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['recruitments'] })
    },
    onError: (error) => {
      throw error
    },
  })
}

export const useConfirmRecruitment = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, isConfirmed }: { id: string; isConfirmed: boolean }) => confirmRecruitmentApi(id, isConfirmed),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['recruitments'] })
    },
    onError: (error) => {
      throw error
    },
  })
}

export const useConfirmRecruitmentsBulk = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (ids: string[]) => confirmRecruitmentsBulkApi(ids),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['recruitments'] })
    },
    onError: (error) => {
      throw error
    },
  })
}

export const useTransferRecruitment = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => transferRecruitmentApi(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['recruitments'] })
    },
    onError: (error) => {
      throw error
    },
  })
}
