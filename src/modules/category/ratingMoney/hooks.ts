import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { getRatingMoneysApi, createRatingMoneyApi, updateRatingMoneyApi, deleteRatingMoneyApi, exportRatingMoneysExcelApi, type RatingMoney } from './api'

export const useRatingMoneys = () => {
  return useQuery({
    queryKey: ['ratingMoneys'],
    queryFn: async () => {
      const response = await getRatingMoneysApi()
      return response.data?.data || []
    },
  })
}

export const useCreateRatingMoney = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: createRatingMoneyApi,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['ratingMoneys'] })
    },
  })
}

export const useUpdateRatingMoney = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ positionId, ratingSerialKey, data }: { positionId: string; ratingSerialKey: string; data: { rating_Money: number; user_Serial_Key: string } }) => 
      updateRatingMoneyApi(positionId, ratingSerialKey, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['ratingMoneys'] })
    },
  })
}

export const useDeleteRatingMoney = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ positionId, ratingSerialKey }: { positionId: string; ratingSerialKey: string }) => 
      deleteRatingMoneyApi(positionId, ratingSerialKey),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['ratingMoneys'] })
    },
    onError: (error) => {
      throw error
    },
  })
}

export const useExportRatingMoneysExcel = () => {
  return useMutation({
    mutationFn: async (data: Array<{ rating_ID: string; position_ID: string; rating_Money: number }>) => {
      const response = await exportRatingMoneysExcelApi(data)
      const url = window.URL.createObjectURL(new Blob([response.data]))
      const link = document.createElement('a')
      link.href = url
      link.setAttribute('download', `BinhBauChucVu_${new Date().toISOString().split('T')[0]}.xlsx`)
      document.body.appendChild(link)
      link.click()
      link.remove()
    },
  })
}
