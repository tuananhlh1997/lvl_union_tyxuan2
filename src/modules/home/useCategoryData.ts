import { useQuery } from '@tanstack/react-query'
import { getJobsApi } from '@/modules/category/job/api'
import { getPositionsApi } from '@/modules/category/position/api'
import { getContractTypesApi } from '@/modules/category/contractType/api'
import { getEducationsApi } from '@/modules/category/education/api'
import { getCertificatesApi } from '@/modules/category/certificates/api'
import { getComputerSkillsApi } from '@/modules/category/computerSkill/api'
import { getForeignLanguagesApi } from '@/modules/category/foreignLanguage/api'
import { qualificationAPI } from '@/modules/category/qualification/api'
import { getReligionsApi } from '@/modules/category/religion/api'
import { getNationsApi } from '@/modules/category/nation/api'
import { getStatesApi } from '@/modules/category/state/api'
import { getTypeRatingsApi, getEndYearRatingApi } from '@/modules/humanResources/rating/endYearRating/endYearRatingApi'
import { getMonthlyRatingDataApi, getRatingTypesApi, getFactoriesApi, getUnionDepartmentsApi } from '@/modules/humanResources/ratingMonth/api'

export const useAllCategories = () => {
  const { data: jobsResponse } = useQuery({
    queryKey: ['jobs'],
    queryFn: getJobsApi,
    staleTime: 5 * 60 * 1000
  })

  const { data: positionsResponse } = useQuery({
    queryKey: ['positions'],
    queryFn: getPositionsApi,
    staleTime: 5 * 60 * 1000
  })

  const { data: contractTypesResponse } = useQuery({
    queryKey: ['contractTypes'],
    queryFn: getContractTypesApi,
    staleTime: 5 * 60 * 1000
  })

  const { data: educationsResponse } = useQuery({
    queryKey: ['educations'],
    queryFn: getEducationsApi,
    staleTime: 5 * 60 * 1000
  })

  const { data: certificatesResponse } = useQuery({
    queryKey: ['certificates'],
    queryFn: getCertificatesApi,
    staleTime: 5 * 60 * 1000
  })

  const { data: computerSkillsResponse } = useQuery({
    queryKey: ['computerSkills'],
    queryFn: getComputerSkillsApi,
    staleTime: 5 * 60 * 1000
  })

  const { data: foreignLanguagesResponse } = useQuery({
    queryKey: ['foreignLanguages'],
    queryFn: getForeignLanguagesApi,
    staleTime: 5 * 60 * 1000
  })

  const { data: qualificationsResponse } = useQuery({
    queryKey: ['qualifications'],
    queryFn: qualificationAPI.getQualifications,
    staleTime: 5 * 60 * 1000
  })

  const { data: religionsResponse } = useQuery({
    queryKey: ['religions'],
    queryFn: getReligionsApi,
    staleTime: 5 * 60 * 1000
  })

  const { data: nationsResponse } = useQuery({
    queryKey: ['nations'],
    queryFn: getNationsApi,
    staleTime: 5 * 60 * 1000
  })

  const { data: statesResponse } = useQuery({
    queryKey: ['states'],
    queryFn: getStatesApi,
    staleTime: 5 * 60 * 1000
  })

  const { data: typeRatingsResponse } = useQuery({
    queryKey: ['typeRatings'],
    queryFn: getTypeRatingsApi,
    staleTime: 5 * 60 * 1000
  })

  const { data: ratingTypesResponse } = useQuery({
    queryKey: ['ratingTypes'],
    queryFn: getRatingTypesApi,
    staleTime: 5 * 60 * 1000
  })

  const { data: factoriesResponse } = useQuery({
    queryKey: ['factoriesMonth'],
    queryFn: getFactoriesApi,
    staleTime: 5 * 60 * 1000
  })

  const { data: departmentsResponse } = useQuery({
    queryKey: ['departmentsMonth'],
    queryFn: getUnionDepartmentsApi,
    staleTime: 5 * 60 * 1000
  })

  return {
    jobs: jobsResponse?.data?.data || [],
    positions: positionsResponse?.data?.data || [],
    contractTypes: contractTypesResponse?.data?.data || [],
    educations: educationsResponse?.data?.data || [],
    certificates: certificatesResponse?.data?.data || [],
    computerSkills: computerSkillsResponse?.data?.data || [],
    foreignLanguages: foreignLanguagesResponse?.data?.data || [],
    qualifications: qualificationsResponse || [],
    religions: religionsResponse?.data?.data || [],
    nations: nationsResponse?.data?.data || [],
    states: statesResponse?.data?.data || [],
    typeRatings: typeRatingsResponse?.data?.data || [],
    ratingTypes: ratingTypesResponse?.data?.data || [],
    factories: factoriesResponse?.data?.data || [],
    departments: departmentsResponse?.data?.data || [],
    getEndYearRating: getEndYearRatingApi,
    getMonthlyRating: getMonthlyRatingDataApi
  }
}
