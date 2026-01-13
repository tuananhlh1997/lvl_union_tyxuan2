import { useQuery, useMutation } from '@tanstack/react-query'
import { getMonthlyUnauthorizedLeaveApi, getFactoriesApi, exportMonthlyUnauthorizedLeaveExcel, type MonthlyUnauthorizedLeaveRequest } from './monthlyUnauthorizedLeaveApi'

export const useMonthlyUnauthorizedLeave = (params: MonthlyUnauthorizedLeaveRequest, enabled: boolean = true) =>
  useQuery({
    queryKey: ['monthlyUnauthorizedLeave', params],
    queryFn: async () => {
      const res = await getMonthlyUnauthorizedLeaveApi(params)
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

export const useExportMonthlyUnauthorizedLeaveExcel = () =>
  useMutation({
    mutationFn: exportMonthlyUnauthorizedLeaveExcel,
  })
