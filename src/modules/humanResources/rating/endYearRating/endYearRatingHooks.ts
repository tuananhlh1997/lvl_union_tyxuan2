import { useQuery, useMutation } from '@tanstack/react-query'
import { getEndYearRatingApi, getTypeRatingsApi, getFactoriesApi, exportEndYearRatingExcel, getEndYearRatingReportApi, getEndYearRatingDetailReportApi, getPersonRatingByIdApi } from './endYearRatingApi'

export const useEndYearRating = (year: number, typeRating: string) =>
  useQuery({
    queryKey: ['endYearRating', year, typeRating],
    queryFn: async () => {
      const res = await getEndYearRatingApi(year, typeRating)
      return res.data.data
    },
    enabled: !!year && year > 0 && !!typeRating && typeRating !== ''
  })

export const useTypeRatings = () =>
  useQuery({
    queryKey: ['typeRatings'],
    queryFn: async () => {
      const res = await getTypeRatingsApi()
      return res.data.data
    }
  })

export const useFactories = () =>
  useQuery({
    queryKey: ['factories'],
    queryFn: async () => {
      const res = await getFactoriesApi()
      return res.data.data.map(f => f.factory)
    }
  })

export const useExportEndYearRatingExcel = () =>
  useMutation({
    mutationFn: async (data: any[]) => {
      const res = await exportEndYearRatingExcel(data)
      const blob = res.data as Blob
      const url = window.URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = url
      const timestamp = new Date().toISOString().slice(0, 10)
      link.download = `BinhBauCuoiNam_${timestamp}.xlsx`
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
      window.URL.revokeObjectURL(url)
    },
  })

export const useEndYearRatingReport = (year: number, ratingType: string, factory: string, enabled: boolean) =>
  useQuery({
    queryKey: ['endYearRatingReport', year, ratingType, factory],
    queryFn: async () => {
      const res = await getEndYearRatingReportApi(year, ratingType, factory)
      return res.data.data
    },
    enabled: enabled && !!year && year > 0 && !!ratingType && ratingType !== '' && !!factory && factory !== ''
  })

export const useEndYearRatingDetailReport = (year: number, ratingType: string, factory: string, enabled: boolean) =>
  useQuery({
    queryKey: ['endYearRatingDetailReport', year, ratingType, factory],
    queryFn: async () => {
      const res = await getEndYearRatingDetailReportApi(year, ratingType, factory)
      return res.data.data
    },
    enabled: enabled && !!year && year > 0 && !!ratingType && ratingType !== '' && !!factory && factory !== ''
  })

export const usePersonRatingById = (personId: string, year: number, enabled: boolean = true) =>
  useQuery({
    queryKey: ['personRating', personId, year],
    queryFn: async () => {
      const res = await getPersonRatingByIdApi(personId, year)
      return res.data.data
    },
    enabled: enabled && !!personId && personId.trim() !== '' && !!year && year > 0
  })
