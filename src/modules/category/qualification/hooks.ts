import { useQuery, useMutation } from '@tanstack/react-query'
import { qualificationAPI, type Qualification } from './api'

export const useQualifications = () => {
  return useQuery({
    queryKey: ['qualifications'],
    queryFn: qualificationAPI.getQualifications,
  })
}

export const useAddQualification = () => {
  return useMutation({
    mutationFn: (data: Omit<Qualification, 'modified_Date'>) => qualificationAPI.addQualification(data),
  })
}

export const useUpdateQualification = () => {
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: Omit<Qualification, 'modified_Date'> }) =>
      qualificationAPI.updateQualification(id, data),
  })
}

export const useDeleteQualification = () => {
  return useMutation({
    mutationFn: (id: string) => qualificationAPI.deleteQualification(id),
    onError: (error) => {
      throw error
    },
  })
}
