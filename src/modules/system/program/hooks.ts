import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { getMenusApi, createMenuApi, updateMenuApi, deleteMenuApi, type CreateMenuData, type UpdateMenuData } from './api'

export const useMenus = () => {
  return useQuery({
    queryKey: ['menus'],
    queryFn: async () => {
      const res = await getMenusApi()
      return res.data?.data || []
    },
  })
}

export const useCreateMenu = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (data: CreateMenuData) => createMenuApi(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['menus'] })
    },
  })
}

export const useUpdateMenu = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ menuId, data }: { menuId: string; data: UpdateMenuData }) =>
      updateMenuApi(menuId, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['menus'] })
    },
  })
}

export const useDeleteMenu = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (menuId: string) => deleteMenuApi(menuId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['menus'] })
    },
  })
}
