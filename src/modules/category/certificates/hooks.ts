import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { getCertificatesApi, createCertificateApi, updateCertificateApi, deleteCertificateApi, exportCertificatesExcelApi, type Certificate } from './api'

export const useCertificates = () => {
  return useQuery({
    queryKey: ['certificates'],
    queryFn: async () => {
      const res = await getCertificatesApi()
      return res.data?.data || []
    },
  })
}

export const useCreateCertificate = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (data: Omit<Certificate, 'modified_Date'>) => createCertificateApi(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['certificates'] })
    },
  })
}

export const useUpdateCertificate = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ certificateId, data }: { certificateId: string; data: Omit<Certificate, 'modified_Date'> }) =>
      updateCertificateApi(certificateId, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['certificates'] })
    },
  })
}

export const useDeleteCertificate = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (certificateId: string) => deleteCertificateApi(certificateId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['certificates'] })
    },
    onError: (error) => {
      throw error
    },
  })
}

export const useExportCertificatesExcel = () => {
  return useMutation({
    mutationFn: async (data: Array<{ certificates_ID: string; certificates_Name: string; remark: string | null }>) => {
      const res = await exportCertificatesExcelApi(data)
      const blob = res.data as Blob
      const url = window.URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = url
      const timestamp = new Date().toISOString().slice(0, 10)
      link.download = `ChungChi_${timestamp}.xlsx`
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
      window.URL.revokeObjectURL(url)
    },
  })
}
