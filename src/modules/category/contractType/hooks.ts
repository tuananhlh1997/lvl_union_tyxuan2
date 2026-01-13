import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { getContractTypesApi, createContractTypeApi, updateContractTypeApi, deleteContractTypeApi, exportContractTypesExcelApi, type ContractType } from './api'

export const useContractTypes = () => {
  return useQuery({
    queryKey: ['contractTypes'],
    queryFn: async () => {
      const response = await getContractTypesApi()
      return response.data.data
    },
  })
}

export const useCreateContractType = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (data: Omit<ContractType, 'modified_Date'>) => {
      const response = await createContractTypeApi(data)
      return response.data
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['contractTypes'] })
    },
  })
}

export const useUpdateContractType = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (data: Omit<ContractType, 'modified_Date'>) => {
      const response = await updateContractTypeApi(data.contract_Serial_Key, data)
      return response.data
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['contractTypes'] })
    },
  })
}

export const useDeleteContractType = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: deleteContractTypeApi,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['contractTypes'] })
    },
    onError: (error) => {
      throw error
    },
  })
}

export const useExportContractTypesExcel = () => {
  return useMutation({
    mutationFn: async (data: any[]) => {
      const response = await exportContractTypesExcelApi(data)
      const blob = response.data
      const url = window.URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = url
      link.download = `LoaiHopDong_${new Date().getTime()}.xlsx`
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
      window.URL.revokeObjectURL(url)
    },
  })
}
