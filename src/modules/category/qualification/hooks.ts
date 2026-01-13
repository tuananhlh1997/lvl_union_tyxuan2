import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { qualificationAPI, type Qualification } from './api'

export const useQualifications = () => {
  return useQuery({
    queryKey: ['qualifications'],
    queryFn: qualificationAPI.getQualifications,
  })
}

export const useAddQualification = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (data: Omit<Qualification, 'user_serial_Key' | 'modified_Date'>) => qualificationAPI.addQualification(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['qualifications'] })
    },
  })
}

export const useUpdateQualification = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: Omit<Qualification, 'user_serial_Key' | 'modified_Date'> }) =>
      qualificationAPI.updateQualification(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['qualifications'] })
    },
  })
}

export const useDeleteQualification = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => qualificationAPI.deleteQualification(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['qualifications'] })
    },
    onError: (error) => {
      throw error
    },
  })
}

export const useExportQualificationsExcel = () => {
  return useMutation({
    mutationFn: async (data: Array<{ qualification_ID: string; qualification_Name: string; remark: string | null }>) => {
      const res = await qualificationAPI.exportQualifications(data)
      const blob = res.data as Blob
      const url = window.URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = url
      const timestamp = new Date().toISOString().slice(0, 10)
      link.download = `TrinhDo_${timestamp}.xlsx`
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
      window.URL.revokeObjectURL(url)
    },
  })
}
