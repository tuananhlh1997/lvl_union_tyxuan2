import { axiosInstance } from '@/shared/axios'

export interface EndYearRating {
  sothe: string
  hoten: string
  donvi: string
  ngayvao: string
  ngaykyhd: string
  chucvu: string
  sothanG_LAMVIEC: string
  sothanG_BB: string
  bb: string
  bB_A: string
  bB_B: string
  bB_C: string
  bB_D: string
  bB_OX: string
  bB_HS: string
  ro: string
  o: string
  pt: string
  nO2: string
  th: string
  om: string
  co: string
  p: string
  kt: string
  r1: string
  nO1: string
  khh: string
  qs: string
  ts: string
  tnld: string
  dq: string
  ds: string
  st: string
  pd: string
}

export const getEndYearRatingApi = (year: number, typeRating: string) =>
  axiosInstance.post<{ success: boolean; message: string; messageVi: string; data: EndYearRating[] }>(
    '/Person/Rating/DataRatingEndYear',
    { nam: String(year), binhbau: typeRating }
  )

export const getTypeRatingsApi = () =>
  axiosInstance.get<{ success: boolean; message: string; messageVi: string; data: string[] }>(
    '/Person/Rating/DataRatingEndYear/type_rating'
  )

export const getFactoriesApi = () =>
  axiosInstance.get<{ success: boolean; message: string; messageVi: string; data: { factory: string }[] }>(
    '/Department/factory/khuB'
  )

export const exportEndYearRatingExcel = (data: any[]) =>
  axiosInstance.post('/Person/Rating/DataRatingEndYear/export-excel', { data }, {
    responseType: 'blob',
  })

export const getEndYearRatingReportApi = (year: number, ratingType: string, factory: string) =>
  axiosInstance.post<{ success: boolean; message: string; messageVi: string; data: any[] }>(
    '/Person/Rating/DataRatingEndYear/report/list',
    { year, factory }
  )

export const getEndYearRatingDetailReportApi = (year: number, ratingType: string, factory: string) =>
  axiosInstance.post<{ success: boolean; message: string; messageVi: string; data: any[] }>(
    '/Person/Rating/DataRatingEndYear/report/detail',
    { year, binhbau: ratingType, factory }
  )

export const getPersonRatingByIdApi = (personId: string, year: number) =>
  axiosInstance.post<{ success: boolean; message: string; messageVi: string; data: EndYearRating | null }>(
    '/Person/Rating/DataRatingEndYear/search',
    { sothe: personId, nam: String(year) }
  )
