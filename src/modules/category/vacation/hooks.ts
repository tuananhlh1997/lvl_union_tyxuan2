import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { getVacationsApi, createVacationApi, updateVacationApi, deleteVacationApi, exportVacationsExcelApi, type Vacation } from './api'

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
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (data: Omit<Vacation, 'modified_Date'>) => createVacationApi(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['vacations'] })
    },
  })
}

export const useUpdateVacation = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ vacationId, data }: { vacationId: string; data: { vacation_Name: string; vacation_Name_CN: string | null; salary_Percent: number; remark: string; user_Serial_Key: string } }) =>
      updateVacationApi(vacationId, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['vacations'] })
    },
  })
}

export const useDeleteVacation = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (vacationId: string) => deleteVacationApi(vacationId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['vacations'] })
    },
    onError: (error) => {
      throw error
    },
  })
}

export const useExportVacationsExcel = () => {
  return useMutation({
    mutationFn: async (data: Array<{ vacation_Serial_Key: string; vacation_ID: string; vacation_Name: string; remark: string }>) => {
      const res = await exportVacationsExcelApi(data)
      const blob = res.data as Blob
      const url = window.URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = url
      const timestamp = new Date().toISOString().slice(0, 10)
      link.download = `LoaiPhep_${timestamp}.xlsx`
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
      window.URL.revokeObjectURL(url)
    },
  })
}
