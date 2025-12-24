import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { getUsersApi, getRolesApi, registerUserApi, updateUserApi, deleteUserApi, toggleLockUserApi, type User, type Role } from './api'
import { queryKeys } from '@/shared/lib/query-keys'

export const useUsers = () => {
  return useQuery({
    queryKey: queryKeys.user.list(),
    queryFn: async () => {
      const res = await getUsersApi()
      return res.data.data || []
    },
  })
}

export const useRoles = () => {
  return useQuery({
    queryKey: queryKeys.user.roles(),
    queryFn: async () => {
      try {
        const res = await getRolesApi()
        return res.data.data || []
      } catch (err) {
        console.error('Failed to fetch roles:', err)
        throw err
      }
    },
    staleTime: 1000 * 60 * 5,
  })
}

export const useRegisterUser = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: registerUserApi,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.user.list() })
    },
  })
}

export const useUpdateUser = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ user_ID, data }: { user_ID: string; data: Parameters<typeof updateUserApi>[1] }) =>
      updateUserApi(user_ID, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.user.list() })
    },
  })
}

export const useDeleteUser = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: deleteUserApi,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.user.list() })
    },
  })
}

export const useToggleLockUser = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ user_ID, is_Lock }: { user_ID: string; is_Lock: boolean }) =>
      toggleLockUserApi(user_ID, is_Lock),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.user.list() })
    },
  })
}
