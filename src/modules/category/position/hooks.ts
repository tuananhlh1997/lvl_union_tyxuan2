import { useQuery, useMutation } from '@tanstack/react-query'
import { getPositionsApi, createPositionApi, updatePositionApi, deletePositionApi, type Position } from './api'

export const usePositions = () => {
  return useQuery({
    queryKey: ['positions'],
    queryFn: async () => {
      const res = await getPositionsApi()
      return res.data?.data || []
    },
  })
}

export const useCreatePosition = () => {
  return useMutation({
    mutationFn: (data: Omit<Position, 'modified_Date'>) => createPositionApi(data),
  })
}

export const useUpdatePosition = () => {
  return useMutation({
    mutationFn: ({ positionId, data }: { positionId: string; data: Omit<Position, 'modified_Date'> }) =>
      updatePositionApi(positionId, data),
  })
}

export const useDeletePosition = () => {
  return useMutation({
    mutationFn: (positionId: string) => deletePositionApi(positionId),
    onError: (error) => {
      throw error
    },
  })
}
