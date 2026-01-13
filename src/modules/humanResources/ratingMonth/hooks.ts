import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { getFactoriesApi, getUnionDepartmentsApi, getMonthlyRatingDataApi, getRatingTypesApi, submitRatingApi, exportRatingExcelApi } from './api'

export const useFactories = () => {
  return useQuery({
    queryKey: ['factoriesMonth'],
    queryFn: async () => {
      const res = await getFactoriesApi()
      return res.data.data || []
    },
  })
}

export const useUnionDepartments = () => {
  return useQuery({
    queryKey: ['unionDepartmentsMonth'],
    queryFn: async () => {
      const res = await getUnionDepartmentsApi()
      return res.data.data || []
    },
  })
}

export const useMonthlyRatingData = (chkdonvi: boolean, bophan: string, ngay: string, enabled: boolean = false) => {
  return useQuery({
    queryKey: ['monthlyRating', chkdonvi, bophan, ngay],
    queryFn: async () => {
      const res = await getMonthlyRatingDataApi(chkdonvi, bophan, ngay)
      return res.data.data || []
    },
    enabled: enabled && !!bophan && !!ngay,
    staleTime: 0,
    gcTime: 0,
    refetchOnMount: false,
    refetchOnWindowFocus: false,
  })
}

export const useRatingTypes = () => {
  return useQuery({
    queryKey: ['ratingTypes'],
    queryFn: async () => {
      const res = await getRatingTypesApi()
      return res.data.data || []
    },
  })
}

export const useSubmitRating = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ ngay, sothe, binhbau, user }: { ngay: string; sothe: string; binhbau: string; user: string }) =>
      submitRatingApi(ngay, sothe, binhbau, user),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['monthlyRating'] })
    },
  })
}

export const useExportRatingExcel = () => {
  return useMutation({
    mutationFn: (data: any[]) => exportRatingExcelApi(data),
  })
}
