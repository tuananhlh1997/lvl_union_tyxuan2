import { axiosInstance } from '@/shared/axios'

export interface Department {
  department_ID: string
  department_Name: string
}

export interface Factory {
  factory: string
}

export interface YearRating {
  person_Serial_Key: string
  person_ID: string
  person_Name: string
  date_Come_In: string
  job_ID: string
  department_ID: string
  month_Year_Rating: string
  rating_ID: string
  a: string
  b: string
  c: string
  ox: string
  t1: string
  t2: string
  t3: string
  t4: string
  t5: string
  t6: string
  t7: string
  t8: string
  t9: string
  t10: string
  t11: string
  t12: string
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

export const getDepartmentsApi = () =>
  axiosInstance.get<{ success: boolean; message: string; messageVi: string; data: Department[] }>('/Department')

export const getFactoriesApi = () =>
  axiosInstance.get<{ success: boolean; message: string; messageVi: string; data: Factory[] }>('/Department/factory')

export const getYearRatingByDepartmentApi = (departmentId?: string, year?: number) =>
  axiosInstance.post<{ success: boolean; message: string; messageVi: string; data: YearRating[] }>('/ListYearRating/department', {
    year: year || new Date().getFullYear(),
    department_ID: departmentId
  })

export const getYearRatingByPersonApi = (personId?: string, year?: number) =>
  axiosInstance.post<{ success: boolean; message: string; messageVi: string; data: YearRating[] }>('/ListYearRating/person', {
    year: year || new Date().getFullYear(),
    person_ID: personId
  })

export const getMonthlyRatingDataApi = (chkdonvi: boolean, bophan: string, ngay: string) =>
  axiosInstance.post<{ success: boolean; message: string; messageVi: string; data: RatingPerson[] }>('/Person/Rating/DataCaculateRating', {
    chkdonvi,
    bophan,
    ngay,
  })

export const getUnionDepartmentsApi = () =>
  axiosInstance.get<{ success: boolean; message: string; messageVi: string; data: Department[] }>('/Department/unionKhuB')

export const getYearRatingByFactoryApi = (factory?: string, year?: number) =>
  axiosInstance.post<{ success: boolean; message: string; messageVi: string; data: YearRating[] }>('/ListYearRating/factory', {
    year: year || new Date().getFullYear(),
    factory: factory
  })
