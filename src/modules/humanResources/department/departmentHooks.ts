import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { getDepartmentsApi, getDepartmentsZoneAApi, createDepartmentApi, updateDepartmentApi, deleteDepartmentApi, exportDepartmentExcel, getFactoriesApi, getBranchesApi, createBranchApi, updateBranchApi, deleteBranchApi, exportBranchExcel, getPrintCardDepartmentsApi, updatePrintCardDepartmentApi } from './departmentApi'

export const useDepartments = () =>
  useQuery({
    queryKey: ['departments'],
    queryFn: async () => {
      const res = await getDepartmentsApi()
      return res.data.data
    },
  })

export const useAllDepartments = () =>
  useQuery({
    queryKey: ['allDepartments'],
    queryFn: async () => {
      const [resB, resA] = await Promise.all([
        getDepartmentsApi(),
        getDepartmentsZoneAApi().catch(() => ({ data: { data: [] } }))
      ])
      return [...resB.data.data, ...resA.data.data]
    },
  })

export const useCreateDepartment = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: createDepartmentApi,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['departments'] })
    },
  })
}

export const useUpdateDepartment = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: any }) => updateDepartmentApi(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['departments'] })
    },
  })
}

export const useDeleteDepartment = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: deleteDepartmentApi,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['departments'] })
    },
  })
}

export const useFactories = () =>
  useQuery({
    queryKey: ['departmentFactories'],
    queryFn: async () => {
      const res = await getFactoriesApi()
      return res.data.data.map(f => f.factory)
    },
  })

export const useBranches = () =>
  useQuery({
    queryKey: ['departmentBranches'],
    queryFn: async () => {
      const res = await getBranchesApi()
      return res.data.data
    },
  })

export const useCreateBranch = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: createBranchApi,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['departmentBranches'] })
    },
  })
}

export const useUpdateBranch = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: any }) => updateBranchApi(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['departmentBranches'] })
    },
  })
}

export const useDeleteBranch = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: deleteBranchApi,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['departmentBranches'] })
    },
  })
}

export const useExportBranchExcel = () =>
  useMutation({
    mutationFn: exportBranchExcel,
  })

export const useExportDepartmentExcel = () =>
  useMutation({
    mutationFn: exportDepartmentExcel,
  })

export const usePrintCardDepartments = () =>
  useQuery({
    queryKey: ['printCardDepartments'],
    queryFn: async () => {
      const res = await getPrintCardDepartmentsApi()
      return res.data.data
    },
  })

export const useUpdatePrintCardDepartment = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: any }) => updatePrintCardDepartmentApi(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['printCardDepartments'] })
    },
  })
}
