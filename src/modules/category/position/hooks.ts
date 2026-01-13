import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { getPositionsApi, deletePositionApi, exportPositionsExcelApi, createPositionApi, updatePositionApi } from './api'

export const usePositions = () => {
  return useQuery({
    queryKey: ['positions'],
    queryFn: async () => {
      const response = await getPositionsApi()
      return response.data.data
    },
  })
}

export const useCreatePosition = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: createPositionApi,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['positions'] })
    },
  })
}

export const useUpdatePosition = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ positionId, data }: { positionId: string; data: any }) =>
      updatePositionApi(positionId, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['positions'] })
    },
  })
}

export const useDeletePosition = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: deletePositionApi,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['positions'] })
    },
    onError: (error) => {
      throw error
    },
  })
}

export const useExportPositionsExcel = () => {
  return useMutation({
    mutationFn: exportPositionsExcelApi,
  })
}
