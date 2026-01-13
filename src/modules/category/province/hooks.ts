import { useQuery } from '@tanstack/react-query'
import { getProvincesApi } from './api'

export const useProvinces = () => {
  return useQuery({
    queryKey: ['provinces'],
    queryFn: async () => {
      const res = await getProvincesApi()
      return res.data?.data || []
    },
  })
}
