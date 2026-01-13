import { useQuery } from '@tanstack/react-query'
import { getDistrictsByProvinceApi } from './api'

export const useDistricts = (provinceId: string) => {
  return useQuery({
    queryKey: ['districts', provinceId],
    queryFn: async () => {
      if (!provinceId) return []
      const res = await getDistrictsByProvinceApi(provinceId)
      return res.data?.data || []
    },
    enabled: !!provinceId,
  })
}
