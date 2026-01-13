import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { getStatesApi, createStateApi, updateStateApi, deleteStateApi, exportStatesExcelApi, type State } from './api'

export const useStates = () => {
  return useQuery({
    queryKey: ['states'],
    queryFn: async () => {
      const res = await getStatesApi()
      return res.data?.data || []
    },
  })
}

export const useCreateState = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (data: Omit<State, 'modified_Date' | 'state_Serial_Key'>) => createStateApi(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['states'] })
    },
  })
}

export const useUpdateState = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ stateId, data }: { stateId: string; data: Omit<State, 'modified_Date' | 'state_Serial_Key'> }) =>
      updateStateApi(stateId, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['states'] })
    },
  })
}

export const useDeleteState = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (stateId: string) => deleteStateApi(stateId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['states'] })
    },
    onError: (error) => {
      throw error
    },
  })
}

export const useExportStatesExcel = () => {
  return useMutation({
    mutationFn: async (data: Array<{ state_ID: string; state_Name: string; remark: string | null }>) => {
      const res = await exportStatesExcelApi(data)
      const blob = res.data as Blob
      const url = window.URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = url
      const timestamp = new Date().toISOString().slice(0, 10)
      link.download = `QuocGia_${timestamp}.xlsx`
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
      window.URL.revokeObjectURL(url)
    },
  })
}
