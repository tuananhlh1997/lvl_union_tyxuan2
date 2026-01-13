import { axiosInstance } from '@/shared/axios'

export interface MonthHoliday {
  month_Year: string
  from_Date: string
  to_Date: string
  number_Day: number
  number_Holiday: number
}

export interface Holiday {
  holiday_Day: string
  holiday_Name: string
  remark: string | null
  user_Serial_Key: string
  modified_Date: string
}

export const getMonthHolidaysApi = () =>
  axiosInstance.get<{ success: boolean; message: string; messageVi: string; data: MonthHoliday[] }>('/category/MonthHoliday/months')

export const getHolidaysApi = () =>
  axiosInstance.get<{ success: boolean; message: string; messageVi: string; data: Holiday[] }>('/category/MonthHoliday/holidays')

export const createMonthHolidayApi = (data: Omit<MonthHoliday, 'number_Day' | 'number_Holiday'>) =>
  axiosInstance.post('/category/MonthHoliday/months', data)

export const updateMonthHolidayApi = (monthYear: string, data: Omit<MonthHoliday, 'number_Day' | 'number_Holiday'>) =>
  axiosInstance.put(`/category/MonthHoliday/months/${monthYear}`, data)

export const deleteMonthHolidayApi = (monthYear: string) =>
  axiosInstance.delete(`/category/MonthHoliday/months/${monthYear}`)

export const createHolidayApi = (data: Omit<Holiday, 'modified_Date'>) =>
  axiosInstance.post('/category/MonthHoliday/holidays', data)

export const updateHolidayApi = (holidayDay: string, data: Omit<Holiday, 'modified_Date'>) =>
  axiosInstance.put(`/category/MonthHoliday/holidays/${holidayDay}`, data)

export const deleteHolidayApi = (holidayDay: string) =>
  axiosInstance.delete(`/category/MonthHoliday/holidays/${holidayDay}`)

export const exportMonthHolidaysExcelApi = (data: MonthHoliday[]) =>
  axiosInstance.post('/category/MonthHoliday/export-excel', { data }, { responseType: 'blob' })

export const exportHolidaysExcelApi = (data: Holiday[]) =>
  axiosInstance.post('/category/MonthHoliday/holidays/export-excel', { data }, { responseType: 'blob' })

export const countWorkingDaysApi = (monthYear: string) =>
  axiosInstance.post<{ success: boolean; data: { fromDate: string; toDate: string; workingDays: number } }>('/category/MonthHoliday/count-working-days', { monthYear })
