import { useQuery, useMutation } from '@tanstack/react-query'
import { getRatingMoneysApi, createRatingMoneyApi, updateRatingMoneyApi, deleteRatingMoneyApi, type RatingMoney } from './api'

export const useRatingMoneys = () => {
  return useQuery({
    queryKey: ['ratingMoneys'],
    queryFn: async () => {
      const res = await getRatingMoneysApi()
      return res.data?.data || []
    },
  })
}

export const useCreateRatingMoney = () => {
  return useMutation({
    mutationFn: (data: { position_ID: string; rating_Serial_Key: string; rating_Money: number; user_Serial_Key: string }) => createRatingMoneyApi(data),
  })
}

export const useUpdateRatingMoney = () => {
  return useMutation({
    mutationFn: ({ positionId, ratingSerialKey, data }: { positionId: string; ratingSerialKey: string; data: { rating_Money: number; user_Serial_Key: string } }) =>
      updateRatingMoneyApi(positionId, ratingSerialKey, data),
  })
}

export const useDeleteRatingMoney = () => {
  return useMutation({
    mutationFn: ({ positionId, ratingSerialKey }: { positionId: string; ratingSerialKey: string }) => deleteRatingMoneyApi(positionId, ratingSerialKey),
    onError: (error) => {
      throw error
    },
  })
}
