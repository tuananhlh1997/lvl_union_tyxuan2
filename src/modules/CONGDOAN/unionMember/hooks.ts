import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { getUnionMembersApi, getNonMembersApi, getJoinedMembersApi, getUnionMembersByDateApi, createUnionMemberApi, updateUnionMemberApi, deleteUnionMemberApi, exportUnionMembersExcelApi, type UnionMember } from './api'

export const useUnionMembers = (shouldFetch: boolean, filterType: 'all' | 'non-members' | 'joined-members') => {
  return useQuery({
    queryKey: ['unionMembers', filterType],
    queryFn: async () => {
      let response
      if (filterType === 'non-members') {
        response = await getNonMembersApi()
      } else if (filterType === 'joined-members') {
        response = await getJoinedMembersApi()
      } else {
        response = await getUnionMembersApi()
      }
      return response.data.data
    },
    enabled: shouldFetch,
    refetchOnWindowFocus: false,
    staleTime: 5 * 60 * 1000,
  })
}

export const useCreateUnionMember = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (data: Partial<UnionMember>) => {
      const response = await createUnionMemberApi(data)
      return response.data
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['unionMembers'] })
    },
  })
}

export const useUpdateUnionMember = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (data: Partial<UnionMember> & { person_ID: string }) => {
      const response = await updateUnionMemberApi(data)
      return response.data
    },
    onSuccess: () => {
      // queryClient.invalidateQueries({ queryKey: ['unionMembers'] })
    },
  })
}

export const useDeleteUnionMember = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: deleteUnionMemberApi,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['unionMembers'] })
    },
  })
}

export const useUnionMembersByDate = (startDate: string, endDate: string, shouldFetch: boolean = true) => {
  return useQuery({
    queryKey: ['unionMembers', 'byDate', startDate, endDate],
    queryFn: async () => {
      const response = await getUnionMembersByDateApi(startDate, endDate)
      return response.data.data
    },
    enabled: !!startDate && !!endDate && shouldFetch,
    refetchOnWindowFocus: false,
    staleTime: 5 * 60 * 1000,
  })
}

export const useExportUnionMembersExcel = () => {
  return useMutation({
    mutationFn: async (data: UnionMember[]) => {
      const response = await exportUnionMembersExcelApi(data)
      const blob = response.data
      const url = window.URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = url
      link.download = `DanhSachDoanVien_${new Date().getTime()}.xlsx`
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
      window.URL.revokeObjectURL(url)
    },
  })
}
