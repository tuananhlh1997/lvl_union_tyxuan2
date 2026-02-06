import { useQuery, useMutation } from '@tanstack/react-query'
import { getRatingsApi, createRatingApi, updateRatingApi, deleteRatingApi, type Rating } from './api'

export const useRatings = () => {
  return useQuery({
    queryKey: ['ratings'],
    queryFn: async () => {
      const res = await getRatingsApi()
      return res.data?.data || []
    },
  })
}

export const useCreateRating = () => {
  return useMutation({
    mutationFn: (data: Omit<Rating, 'modified_Date'>) => createRatingApi(data),
  })
}

export const useUpdateRating = () => {
  return useMutation({
    mutationFn: ({ ratingId, data }: { ratingId: string; data: Omit<Rating, 'modified_Date'> }) =>
      updateRatingApi(ratingId, data),
  })
}

export const useDeleteRating = () => {
  return useMutation({
    mutationFn: (ratingId: string) => deleteRatingApi(ratingId),
    onError: (error) => {
      throw error
    },
  })
}
