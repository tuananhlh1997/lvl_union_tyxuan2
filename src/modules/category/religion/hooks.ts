import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { getReligionsApi, createReligionApi, updateReligionApi, deleteReligionApi, exportReligionsExcelApi, type Religion } from './api'

export const useReligions = () => {
  return useQuery({
    queryKey: ['religions'],
    queryFn: async () => {
      const res = await getReligionsApi()
      return res.data?.data || []
    },
  })
}

export const useCreateReligion = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (data: Omit<Religion, 'modified_Date'>) => createReligionApi(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['religions'] })
    },
  })
}

export const useUpdateReligion = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ religionKey, data }: { religionKey: string; data: Omit<Religion, 'modified_Date'> }) =>
      updateReligionApi(religionKey, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['religions'] })
    },
  })
}

export const useDeleteReligion = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (religionKey: string) => deleteReligionApi(religionKey),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['religions'] })
    },
    onError: (error) => {
      throw error
    },
  })
}

export const useExportReligionsExcel = () => {
  return useMutation({
    mutationFn: async (data: Array<{ religion_Serial_Key: string; religion_Name: string }>) => {
      const res = await exportReligionsExcelApi(data)
      const blob = res.data as Blob
      const url = window.URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = url
      const timestamp = new Date().toISOString().slice(0, 10)
      link.download = `TonGiao_${timestamp}.xlsx`
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
      window.URL.revokeObjectURL(url)
    },
  })
}
