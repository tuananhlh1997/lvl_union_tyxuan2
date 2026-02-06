import { useQuery, useMutation } from '@tanstack/react-query'
import { getCertificatesApi, createCertificateApi, updateCertificateApi, deleteCertificateApi, type Certificate } from './api'

export const useCertificates = () => {
  return useQuery({
    queryKey: ['certificates'],
    queryFn: async () => {
      const res = await getCertificatesApi()
      return res.data?.data || []
    },
  })
}

// Không invalidateQueries - parent component sẽ xử lý optimistic update
export const useCreateCertificate = () => {
  return useMutation({
    mutationFn: (data: Omit<Certificate, 'modified_Date'>) => createCertificateApi(data),
  })
}

// Không invalidateQueries - parent component sẽ xử lý optimistic update
export const useUpdateCertificate = () => {
  return useMutation({
    mutationFn: ({ certificateId, data }: { certificateId: string; data: Omit<Certificate, 'modified_Date'> }) =>
      updateCertificateApi(certificateId, data),
  })
}

// Không invalidateQueries - parent component sẽ xử lý optimistic update
export const useDeleteCertificate = () => {
  return useMutation({
    mutationFn: (certificateId: string) => deleteCertificateApi(certificateId),
    onError: (error) => {
      throw error
    },
  })
}
