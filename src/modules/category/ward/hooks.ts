import { useQuery } from '@tanstack/react-query'
import { getWardsByDistrictApi } from './api'

export const useWards = (provinceId: string, districtId: string) => {
  return useQuery({
    queryKey: ['wards', provinceId, districtId],
    queryFn: async () => {
      if (!provinceId || !districtId) return []
      const res = await getWardsByDistrictApi(provinceId, districtId)
      return res.data?.data || []
    },
    enabled: !!provinceId && !!districtId,
  })
}
