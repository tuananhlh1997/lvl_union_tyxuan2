import { useQuery } from '@tanstack/react-query'
import { getProvincesNewApi } from './api'

export const useProvincesNew = () => {
  return useQuery({
    queryKey: ['provinces-new'],
    queryFn: async () => {
      const res = await getProvincesNewApi()
      const data = res.data?.data || res.data || []
      return Array.isArray(data) ? data : []
    }
  })
}
