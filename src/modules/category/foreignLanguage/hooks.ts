import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { getForeignLanguagesApi, createForeignLanguageApi, updateForeignLanguageApi, deleteForeignLanguageApi, exportForeignLanguagesExcelApi, type ForeignLanguage } from './api'

export const useForeignLanguages = () => {
  return useQuery({
    queryKey: ['foreignLanguages'],
    queryFn: async () => {
      const res = await getForeignLanguagesApi()
      return res.data?.data || []
    },
  })
}

export const useCreateForeignLanguage = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (data: Omit<ForeignLanguage, 'modified_Date'>) => createForeignLanguageApi(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['foreignLanguages'] })
    },
  })
}

export const useUpdateForeignLanguage = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ foreignLanguageId, data }: { foreignLanguageId: string; data: Omit<ForeignLanguage, 'modified_Date'> }) =>
      updateForeignLanguageApi(foreignLanguageId, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['foreignLanguages'] })
    },
  })
}

export const useDeleteForeignLanguage = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (foreignLanguageId: string) => deleteForeignLanguageApi(foreignLanguageId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['foreignLanguages'] })
    },
    onError: (error) => {
      throw error
    },
  })
}

export const useExportForeignLanguagesExcel = () => {
  return useMutation({
    mutationFn: async (data: Array<{ foreign_Language_ID: string; foreign_Language_Name: string; remark: string | null }>) => {
      const res = await exportForeignLanguagesExcelApi(data)
      const blob = res.data as Blob
      const url = window.URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = url
      const timestamp = new Date().toISOString().slice(0, 10)
      link.download = `NgonNgu_${timestamp}.xlsx`
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
      window.URL.revokeObjectURL(url)
    },
  })
}
