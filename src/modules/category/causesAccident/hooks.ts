import { useQuery, useMutation } from '@tanstack/react-query'
import { getCausesAccidentsApi, createCausesAccidentApi, updateCausesAccidentApi, deleteCausesAccidentApi, generateAccidentIdApi, getTypeAccidentsApi, getTypeAccidentDetailsApi, type CausesAccident } from './api'

export const useCausesAccidents = () => {
  return useQuery({
    queryKey: ['causesAccidents'],
    queryFn: async () => {
      const res = await getCausesAccidentsApi()
      return res.data?.data || []
    },
  })
}

// Không invalidateQueries - parent component sẽ xử lý optimistic update
export const useCreateCausesAccident = () => {
  return useMutation({
    mutationFn: (data: Omit<CausesAccident, 'modified_Date'>) => createCausesAccidentApi(data),
  })
}

// Không invalidateQueries - parent component sẽ xử lý optimistic update
export const useUpdateCausesAccident = () => {
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: Omit<CausesAccident, 'modified_Date'> }) =>
      updateCausesAccidentApi(id, data),
  })
}

// Không invalidateQueries - parent component sẽ xử lý optimistic update
export const useDeleteCausesAccident = () => {
  return useMutation({
    mutationFn: (id: string) => deleteCausesAccidentApi(id),
  })
}

export const useGenerateAccidentId = () => {
  return useMutation({
    mutationFn: (data: { type_Accident: string; type_Accident_Detail: string }) => generateAccidentIdApi(data),
  })
}

export const useTypeAccidents = () => {
  return useQuery({
    queryKey: ['typeAccidents'],
    queryFn: async () => {
      const res = await getTypeAccidentsApi()
      return res.data?.data || []
    },
  })
}

export const useTypeAccidentDetails = () => {
  return useQuery({
    queryKey: ['typeAccidentDetails'],
    queryFn: async () => {
      const res = await getTypeAccidentDetailsApi()
      return res.data?.data || []
    },
  })
}
