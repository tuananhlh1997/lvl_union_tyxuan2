import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { getFactorsInjuryApi, createFactorInjuryApi, updateFactorInjuryApi, deleteFactorInjuryApi, exportFactorsInjuryExcelApi, type FactorInjury } from './factorInjuryApi'

export const useFactorsInjury = () => {
  return useQuery({
    queryKey: ['factorsInjury'],
    queryFn: async () => {
      const response = await getFactorsInjuryApi()
      return response.data?.data || []
    },
  })
}

export const useCreateFactorInjury = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: createFactorInjuryApi,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['factorsInjury'] })
    },
  })
}

export const useUpdateFactorInjury = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: Omit<FactorInjury, 'modified_Date'> }) => updateFactorInjuryApi(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['factorsInjury'] })
    },
  })
}

export const useDeleteFactorInjury = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: deleteFactorInjuryApi,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['factorsInjury'] })
    },
    onError: (error) => {
      throw error
    },
  })
}

export const useExportFactorsInjuryExcel = () => {
  return useMutation({
    mutationFn: async (data: Array<{ factors_Contributing_Injury_ID: string; factors_Contributing_Injury_Name: string; remark: string }>) => {
      const response = await exportFactorsInjuryExcelApi(data)
      const url = window.URL.createObjectURL(new Blob([response.data]))
      const link = document.createElement('a')
      link.href = url
      link.setAttribute('download', `YeuToThietBi_${new Date().toISOString().split('T')[0]}.xlsx`)
      document.body.appendChild(link)
      link.click()
      link.remove()
    },
  })
}
