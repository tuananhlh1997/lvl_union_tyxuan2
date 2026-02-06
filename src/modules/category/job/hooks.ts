import { useQuery, useMutation } from '@tanstack/react-query'
import { getJobsApi, createJobApi, updateJobApi, deleteJobApi, type Job } from './api'

export const useJobs = () => {
  return useQuery({
    queryKey: ['jobs'],
    queryFn: async () => {
      const res = await getJobsApi()
      return res.data?.data || []
    },
  })
}

// Optimistic updates handled in component
export const useCreateJob = () => {
  return useMutation({
    mutationFn: (data: Omit<Job, 'modified_Date'>) => createJobApi(data),
  })
}

export const useUpdateJob = () => {
  return useMutation({
    mutationFn: ({ jobId, data }: { jobId: string; data: Omit<Job, 'modified_Date'> }) => updateJobApi(jobId, data),
  })
}

export const useDeleteJob = () => {
  return useMutation({
    mutationFn: (jobId: string) => deleteJobApi(jobId),
    onError: (error) => {
      throw error
    },
  })
}
