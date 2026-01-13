import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { getNationsApi, createNationApi, updateNationApi, deleteNationApi, exportNationsExcelApi, type Nation } from './api'

export const useNations = () => {
  return useQuery({
    queryKey: ['nations'],
    queryFn: async () => {
      const res = await getNationsApi()
      return res.data?.data || []
    },
  })
}

export const useCreateNation = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (data: Omit<Nation, 'modified_Date'>) => createNationApi(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['nations'] })
    },
  })
}

export const useUpdateNation = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ nationKey, data }: { nationKey: string; data: Omit<Nation, 'modified_Date'> }) =>
      updateNationApi(nationKey, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['nations'] })
    },
  })
}

export const useDeleteNation = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (nationKey: string) => deleteNationApi(nationKey),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['nations'] })
    },
    onError: (error) => {
      throw error
    },
  })
}

export const useExportNationsExcel = () => {
  return useMutation({
    mutationFn: async (data: Array<{ state_Name: string; nation_Serial_Key: string; nation_Name: string }>) => {
      const res = await exportNationsExcelApi(data)
      const blob = res.data as Blob
      const url = window.URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = url
      const timestamp = new Date().toISOString().slice(0, 10)
      link.download = `DanToc_${timestamp}.xlsx`
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
      window.URL.revokeObjectURL(url)
    },
  })
}
