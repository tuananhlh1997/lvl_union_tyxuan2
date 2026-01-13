import { useQuery, useMutation } from '@tanstack/react-query'
import { getStatisticsRatingApi, getFactoriesApi, exportStatisticsRatingExcel, getDetailRatingApi, type StatisticsRatingRequest, type DetailRatingRequest } from './statisticsRatingApi'

export const useStatisticsRating = (params: StatisticsRatingRequest, enabled: boolean = true) =>
  useQuery({
    queryKey: ['statisticsRating', params],
    queryFn: async () => {
      const res = await getStatisticsRatingApi(params)
      return res.data.data
    },
    enabled,
  })

export const useFactories = () =>
  useQuery({
    queryKey: ['factories'],
    queryFn: async () => {
      const res = await getFactoriesApi()
      return res.data.data.map(f => f.factory)
    }
  })

export const useDetailRating = (params: DetailRatingRequest, enabled: boolean = false) =>
  useQuery({
    queryKey: ['detailRating', params],
    queryFn: async () => {
      const res = await getDetailRatingApi(params)
      return res.data.data
    },
    enabled,
  })

export const useExportStatisticsRatingExcel = () =>
  useMutation({
    mutationFn: exportStatisticsRatingExcel,
  })
