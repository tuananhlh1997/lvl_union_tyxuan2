import { useQuery, useMutation } from '@tanstack/react-query'
import { getStandardEvaluationApi, getTypeStandardsApi, exportStandardEvaluationExcel, getStandardEvaluationReportApi } from './standardEvaluationApi'

export const useStandardEvaluation = (year: number, typeStandard: string) =>
  useQuery({
    queryKey: ['standardEvaluation', year, typeStandard],
    queryFn: async () => {
      const res = await getStandardEvaluationApi(year, typeStandard)
      return res.data.data
    },
    enabled: !!year && year > 0 && !!typeStandard && typeStandard !== ''
  })

export const useTypeStandards = () =>
  useQuery({
    queryKey: ['typeStandards'],
    queryFn: async () => {
      const res = await getTypeStandardsApi()
      return res.data.data
    }
  })

export const useExportStandardEvaluationExcel = () =>
  useMutation({
    mutationFn: async (data: any[]) => {
      const res = await exportStandardEvaluationExcel(data)
      const blob = res.data as Blob
      const url = window.URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = url
      const timestamp = new Date().toISOString().slice(0, 10)
      link.download = `DanhGiaTieuChuan_${timestamp}.xlsx`
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
      window.URL.revokeObjectURL(url)
    },
  })

export const useStandardEvaluationReport = (year: number, typeStandard: string) =>
  useQuery({
    queryKey: ['standardEvaluationReport', year, typeStandard],
    queryFn: async () => {
      const res = await getStandardEvaluationReportApi(year, typeStandard)
      return res.data.data
    },
    enabled: !!year && year > 0 && !!typeStandard && typeStandard !== ''
  })
