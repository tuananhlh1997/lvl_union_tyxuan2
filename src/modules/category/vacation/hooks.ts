import { useQuery, useMutation } from '@tanstack/react-query'
import { getVacationsApi, createVacationApi, updateVacationApi, deleteVacationApi, type Vacation } from './api'

export const useVacations = () => {
  return useQuery({
    queryKey: ['vacations'],
    queryFn: async () => {
      const res = await getVacationsApi()
      return res.data?.data || []
    },
  })
}

export const useCreateVacation = () => {
  return useMutation({
    mutationFn: (data: Omit<Vacation, 'modified_Date'>) => createVacationApi(data),
  })
}

export const useUpdateVacation = () => {
  return useMutation({
    mutationFn: ({ vacationId, data }: { vacationId: string; data: Omit<Vacation, 'modified_Date' | 'vacation_ID' | 'vacation_Serial_Key'> & { user_Serial_Key: string } }) =>
      updateVacationApi(vacationId, data),
  })
}

export const useDeleteVacation = () => {
  return useMutation({
    mutationFn: (vacationId: string) => deleteVacationApi(vacationId),
    onError: (error) => {
      throw error
    },
  })
}
