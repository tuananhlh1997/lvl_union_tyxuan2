import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { getEducationsApi, createEducationApi, updateEducationApi, deleteEducationApi, exportEducationsExcelApi, type Education } from './api'

export const useEducations = () => {
  return useQuery({
    queryKey: ['educations'],
    queryFn: async () => {
      const res = await getEducationsApi()
      return res.data?.data || []
    },
  })
}

export const useCreateEducation = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (data: Omit<Education, 'modified_Date'>) => createEducationApi(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['educations'] })
    },
  })
}

export const useUpdateEducation = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ educationId, data }: { educationId: string; data: Omit<Education, 'modified_Date'> }) =>
      updateEducationApi(educationId, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['educations'] })
    },
  })
}

export const useDeleteEducation = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (educationId: string) => deleteEducationApi(educationId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['educations'] })
    },
    onError: (error) => {
      throw error
    },
  })
}

export const useExportEducationsExcel = () => {
  return useMutation({
    mutationFn: async (data: Array<{ education_ID: string; education_Name: string; remark: string | null }>) => {
      const res = await exportEducationsExcelApi(data)
      const blob = res.data as Blob
      const url = window.URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = url
      const timestamp = new Date().toISOString().slice(0, 10)
      link.download = `HocVan_${timestamp}.xlsx`
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
      window.URL.revokeObjectURL(url)
    },
  })
}
