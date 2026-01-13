import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { getJobsApi, createJobApi, updateJobApi, deleteJobApi, exportJobsExcelApi, type Job } from './api'

export const useJobs = () => {
  return useQuery({
    queryKey: ['jobs'],
    queryFn: async () => {
      const res = await getJobsApi()
      return res.data?.data || []
    },
  })
}

export const useCreateJob = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (data: Omit<Job, 'modified_Date'>) => createJobApi(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['jobs'] })
    },
  })
}

export const useUpdateJob = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ jobId, data }: { jobId: string; data: Omit<Job, 'modified_Date'> }) =>
      updateJobApi(jobId, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['jobs'] })
    },
  })
}

export const useDeleteJob = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (jobId: string) => deleteJobApi(jobId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['jobs'] })
    },
    onError: (error) => {
      throw error
    },
  })
}

export const useExportJobsExcel = () => {
  return useMutation({
    mutationFn: async (data: Array<{ job_Serial_Key: string; job_Name: string; remark: string | null }>) => {
      const res = await exportJobsExcelApi(data)
      const blob = res.data as Blob
      const url = window.URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = url
      const timestamp = new Date().toISOString().slice(0, 10)
      link.download = `CongViec_${timestamp}.xlsx`
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
      window.URL.revokeObjectURL(url)
    },
  })
}
