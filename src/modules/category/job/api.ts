import { axiosInstance } from '@/shared/axios'

export interface Job {
  job_Serial_Key: string
  job_Name: string
  remark: string | null
  job_Toxic: boolean
  job_status: boolean
  indirect: boolean
  job_Hide: boolean
  user_Serial_Key: string
  modified_Date: string
}

export const getJobsApi = () =>
  axiosInstance.get<{ success: boolean; message: string; messageVi: string; data: Job[] }>('/category/JobName')

export const createJobApi = (data: Omit<Job, 'modified_Date'>) =>
  axiosInstance.post('/category/JobName', data)

export const updateJobApi = (jobId: string, data: Omit<Job, 'modified_Date'>) =>
  axiosInstance.put(`/category/JobName/${jobId}`, data)

export const deleteJobApi = (jobId: string) =>
  axiosInstance.delete(`/category/JobName/${jobId}`)

export const exportJobsExcelApi = (data: Array<{ job_Serial_Key: string; job_Name: string; remark: string | null }>) =>
  axiosInstance.post('/category/JobName/export-excel', { data }, { responseType: 'blob' })
