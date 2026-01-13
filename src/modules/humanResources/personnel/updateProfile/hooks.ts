import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { getDataPersonsApi, createDataPersonApi, updateDataPersonApi, deleteDataPersonApi, exportDataPersonsExcelApi, searchDataPersonApi, searchDataPersonZoneAApi, type DataPerson, type SearchRequest, type ExportExcelRequest } from './api'

export const useDataPersons = () => {
  return useQuery({
    queryKey: ['dataPersons'],
    queryFn: async () => {
      const response = await getDataPersonsApi()
      return response.data.data
    },
  })
}

export const useCreateDataPerson = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (data: Partial<DataPerson>) => {
      const response = await createDataPersonApi(data)
      return response.data
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['dataPersons'] })
    },
  })
}

export const useUpdateDataPerson = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (data: Partial<DataPerson> & { person_ID: string }) => {
      const response = await updateDataPersonApi(data.person_ID, data)
      return response.data
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['dataPersons'] })
    },
  })
}

export const useDeleteDataPerson = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: deleteDataPersonApi,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['dataPersons'] })
    },
    onError: (error) => {
      throw error
    },
  })
}

export const useExportDataPersonsExcel = () => {
  return useMutation({
    mutationFn: async (request: ExportExcelRequest) => {
      const response = await exportDataPersonsExcelApi(request)
      const blob = response.data
      const url = window.URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = url
      link.download = `HoSoNhanSu_${new Date().getTime()}.xlsx`
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
      window.URL.revokeObjectURL(url)
    },
  })
}

export const useSearchDataPerson = () => {
  return useMutation({
    mutationFn: async ({ type, value }: SearchRequest) => {
      // Gọi cả 2 API song song
      const [resultB, resultA] = await Promise.allSettled([
        searchDataPersonApi({ type, value }),
        searchDataPersonZoneAApi({ type, value })
      ])
      
      // Lấy kết quả từ API nào trả về thành công và có data
      if (resultB.status === 'fulfilled' && resultB.value.data.success && resultB.value.data.data && 
          (Array.isArray(resultB.value.data.data) ? resultB.value.data.data.length > 0 : true)) {
        return resultB.value.data.data
      }
      if (resultA.status === 'fulfilled' && resultA.value.data.success && resultA.value.data.data &&
          (Array.isArray(resultA.value.data.data) ? resultA.value.data.data.length > 0 : true)) {
        return resultA.value.data.data
      }
      
      return null
    },
  })
}
