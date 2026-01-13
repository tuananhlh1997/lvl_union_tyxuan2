import { axiosInstance } from '@/shared/axios'

export interface Department {
  department_ID: string
  department_Name: string
}

export interface Factory {
  factory: string
}

export interface RatingPerson {
  person_id: string
  person_name: string
  donvi: string
  date_come_in: string
  year_rating: string
  month_rating: string
  position_ID: string
  rating_id: string
  oo_vacation: string
  ro_vacation: string
  co_vacation: string
  o_vacation: string
  kt_vacation: string
  r1_Vacation: string
  ts_vacation: string
  tnld_vacation: string
  check_In_Late: string
  dq_vacation: string
  ds_vacation: string
  st_vacation: string
  khhgd_vacation: string
  qs_vacation: string
  p_Vacation: string
  pd_vacation: string
}

export interface RatingType {
  rating_Serial_Key: string
  rating_ID: string
}

export const getFactoriesApi = () =>
  axiosInstance.get<{ success: boolean; message: string; messageVi: string; data: Factory[] }>('/Department/factory')

export const getUnionDepartmentsApi = () =>
  axiosInstance.get<{ success: boolean; message: string; messageVi: string; data: Department[] }>('/Department/unionKhuB')

export const getMonthlyRatingDataApi = (chkdonvi: boolean, bophan: string, ngay: string) =>
  axiosInstance.post<{ success: boolean; message: string; messageVi: string; data: RatingPerson[] }>('/Person/Rating/DataCaculateRating', {
    chkdonvi,
    bophan,
    ngay,
  })

export const getRatingTypesApi = () =>
  axiosInstance.get<{ success: boolean; message: string; messageVi: string; data: RatingType[] }>('/Person/Rating/DataCaculateRating/rating')

export const submitRatingApi = (ngay: string, sothe: string, binhbau: string, user: string) =>
  axiosInstance.post<{ success: boolean; message: string; messageVi: string }>('/Person/Rating/DataCaculateRating/SP_Rating_Month', {
    ngay,
    sothe,
    binhbau,
    user,
  })

export const exportRatingExcelApi = (data: RatingPerson[]) =>
  axiosInstance.post('/Person/Rating/DataCaculateRating/export-excel', { data }, { responseType: 'blob' })
