import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { getCausesAccidentsApi, createCausesAccidentApi, updateCausesAccidentApi, deleteCausesAccidentApi, exportCausesAccidentsExcelApi, getTypeAccidentsApi, getTypeAccidentDetailsApi, type CausesAccident } from './api'

export const useCausesAccidents = () => {
  return useQuery({
    queryKey: ['causesAccidents'],
    queryFn: async () => {
      const response = await getCausesAccidentsApi()
      return response.data?.data || []
    },
  })
}

export const useCreateCausesAccident = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: createCausesAccidentApi,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['causesAccidents'] })
    },
  })
}

export const useUpdateCausesAccident = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: Omit<CausesAccident, 'modified_Date'> }) => updateCausesAccidentApi(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['causesAccidents'] })
    },
  })
}

export const useDeleteCausesAccident = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: deleteCausesAccidentApi,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['causesAccidents'] })
    },
    onError: (error) => {
      throw error
    },
  })
}

export const useExportCausesAccidentsExcel = () => {
  return useMutation({
    mutationFn: async (data: Array<{ causes_Accident_ID: string; causes_Accident_Name: string; type_Accident: string; type_Accident_Detail: string }>) => {
      const response = await exportCausesAccidentsExcelApi(data)
      const url = window.URL.createObjectURL(new Blob([response.data]))
      const link = document.createElement('a')
      link.href = url
      link.setAttribute('download', `LoaiTaiNanLaoDong_${new Date().toISOString().split('T')[0]}.xlsx`)
      document.body.appendChild(link)
      link.click()
      link.remove()
    },
  })
}

export const useTypeAccidents = () => {
  return useQuery({
    queryKey: ['typeAccidents'],
    queryFn: async () => {
      const response = await getTypeAccidentsApi()
      return response.data?.data || []
    },
  })
}

export const useTypeAccidentDetails = () => {
  return useQuery({
    queryKey: ['typeAccidentDetails'],
    queryFn: async () => {
      const response = await getTypeAccidentDetailsApi()
      return response.data?.data || []
    },
  })
}
