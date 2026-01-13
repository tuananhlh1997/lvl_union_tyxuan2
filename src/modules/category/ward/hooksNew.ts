import { useQuery } from '@tanstack/react-query'
import { getWardsNewApi } from './api'

export const useWardsNew = (provinceId: string) => {
  return useQuery({
    queryKey: ['wards-new', provinceId],
    queryFn: async () => {
      const res = await getWardsNewApi(provinceId)
      const data = res.data?.data || res.data || []
      return Array.isArray(data) ? data : []
    },
    enabled: !!provinceId
  })
}
