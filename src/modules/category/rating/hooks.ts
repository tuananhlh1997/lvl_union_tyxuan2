import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { getRatingsApi, createRatingApi, updateRatingApi, deleteRatingApi, exportRatingsExcelApi, type Rating } from './api'

export const useRatings = () => {
  return useQuery({
    queryKey: ['ratings'],
    queryFn: async () => {
      const response = await getRatingsApi()
      return response.data?.data || []
    },
  })
}

export const useCreateRating = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: createRatingApi,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['ratings'] })
    },
  })
}

export const useUpdateRating = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: Omit<Rating, 'modified_Date'> }) => updateRatingApi(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['ratings'] })
    },
  })
}

export const useDeleteRating = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: deleteRatingApi,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['ratings'] })
    },
    onError: (error) => {
      throw error
    },
  })
}

export const useExportRatingsExcel = () => {
  return useMutation({
    mutationFn: async (data: Array<{ rating_Serial_Key: string; rating_ID: string; rating_Name: string }>) => {
      const response = await exportRatingsExcelApi(data)
      const url = window.URL.createObjectURL(new Blob([response.data]))
      const link = document.createElement('a')
      link.href = url
      link.setAttribute('download', `LoaiBinhBau_${new Date().toISOString().split('T')[0]}.xlsx`)
      document.body.appendChild(link)
      link.click()
      link.remove()
    },
  })
}
