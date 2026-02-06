import { useQuery } from '@tanstack/react-query'
import { getDepartmentsApi, getFactoriesApi, getYearRatingByDepartmentApi, getYearRatingByPersonApi, getYearRatingByFactoryApi, getMonthlyRatingDataApi, getUnionDepartmentsApi } from './api'

export const useDepartments = () => {
  return useQuery({
    queryKey: ['departments'],
    queryFn: async () => {
      const res = await getDepartmentsApi()
      return res.data.data || []
    },
  })
}

export const useFactories = () => {
  return useQuery({
    queryKey: ['factories'],
    queryFn: async () => {
      const res = await getFactoriesApi()
      return res.data.data || []
    },
  })
}

export const useYearRatingByDepartment = (departmentId?: string, year?: number, enabled: boolean = false) => {
  return useQuery({
    queryKey: ['yearRating', 'department', departmentId, year],
    queryFn: async () => {
      const res = await getYearRatingByDepartmentApi(departmentId, year)
      return res.data.data || []
    },
    enabled: enabled && !!departmentId,
    staleTime: 5 * 60 * 1000,
    gcTime: 10 * 60 * 1000,
    refetchOnMount: false,
    refetchOnWindowFocus: false,
  })
}

export const useYearRatingByPerson = (personId?: string, year?: number, enabled: boolean = false) => {
  return useQuery({
    queryKey: ['yearRating', 'person', personId, year],
    queryFn: async () => {
      const res = await getYearRatingByPersonApi(personId, year)
      return res.data.data || []
    },
    enabled: enabled && !!personId,
    staleTime: 5 * 60 * 1000,
    gcTime: 10 * 60 * 1000,
    refetchOnMount: false,
    refetchOnWindowFocus: false,
  })
}

export const useUnionDepartments = () => {
  return useQuery({
    queryKey: ['unionDepartments'],
    queryFn: async () => {
      const res = await getUnionDepartmentsApi()
      return res.data.data || []
    },
  })
}

export const useMonthlyRatingData = (chkdonvi: boolean, bophan: string, ngay: string, enabled: boolean = false) => {
  return useQuery({
    queryKey: ['monthlyRating', chkdonvi, bophan, ngay],
    queryFn: async () => {
      const res = await getMonthlyRatingDataApi(chkdonvi, bophan, ngay)
      return res.data.data || []
    },
    enabled: enabled && !!bophan && !!ngay,
    refetchOnMount: false,
    refetchOnWindowFocus: false,
  })
}

export const useYearRatingByFactory = (factory?: string, year?: number, enabled: boolean = false) => {
  return useQuery({
    queryKey: ['yearRating', 'factory', factory, year],
    queryFn: async () => {
      const res = await getYearRatingByFactoryApi(factory, year)
      return res.data.data || []
    },
    enabled: enabled && !!factory,
    staleTime: 5 * 60 * 1000,
    gcTime: 10 * 60 * 1000,
    refetchOnMount: false,
    refetchOnWindowFocus: false,
  })
}
