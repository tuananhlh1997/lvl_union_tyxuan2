import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import {
  getMonthHolidaysApi,
  getHolidaysApi,
  createMonthHolidayApi,
  updateMonthHolidayApi,
  deleteMonthHolidayApi,
  createHolidayApi,
  updateHolidayApi,
  deleteHolidayApi,
  exportMonthHolidaysExcelApi,
  exportHolidaysExcelApi,
  countWorkingDaysApi,
  type MonthHoliday,
  type Holiday,
} from './api'

export const useMonthHolidays = () =>
  useQuery({
    queryKey: ['monthHolidays'],
    queryFn: async () => {
      const response = await getMonthHolidaysApi()
      return response.data.data
    },
  })

export const useHolidays = () =>
  useQuery({
    queryKey: ['holidays'],
    queryFn: async () => {
      const response = await getHolidaysApi()
      return response.data.data
    },
  })

export const useCreateMonthHoliday = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: createMonthHolidayApi,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['monthHolidays'] })
    },
  })
}

export const useUpdateMonthHoliday = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ monthYear, data }: { monthYear: string; data: Omit<MonthHoliday, 'number_Day' | 'number_Holiday'> }) =>
      updateMonthHolidayApi(monthYear, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['monthHolidays'] })
    },
  })
}

export const useDeleteMonthHoliday = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: deleteMonthHolidayApi,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['monthHolidays'] })
    },
    onError: (error) => {
      throw error
    },
  })
}

export const useCreateHoliday = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: createHolidayApi,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['holidays'] })
    },
  })
}

export const useUpdateHoliday = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ holidayDay, data }: { holidayDay: string; data: Omit<Holiday, 'modified_Date'> }) =>
      updateHolidayApi(holidayDay, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['holidays'] })
    },
  })
}

export const useDeleteHoliday = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: deleteHolidayApi,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['holidays'] })
    },
    onError: (error) => {
      throw error
    },
  })
}

export const useExportMonthHolidaysExcel = () =>
  useMutation({
    mutationFn: async (data: MonthHoliday[]) => {
      const response = await exportMonthHolidaysExcelApi(data)
      const blob = response.data as Blob
      const url = window.URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = url
      const timestamp = new Date().toISOString().slice(0, 10)
      link.download = `NgayCong_${timestamp}.xlsx`
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
      window.URL.revokeObjectURL(url)
    },
  })

export const useExportHolidaysExcel = () =>
  useMutation({
    mutationFn: async (data: Holiday[]) => {
      const response = await exportHolidaysExcelApi(data)
      const blob = response.data as Blob
      const url = window.URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = url
      const timestamp = new Date().toISOString().slice(0, 10)
      link.download = `NgayLe_${timestamp}.xlsx`
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
      window.URL.revokeObjectURL(url)
    },
  })

export const useCountWorkingDays = () =>
  useMutation({
    mutationFn: (monthYear: string) =>
      countWorkingDaysApi(monthYear),
  })
