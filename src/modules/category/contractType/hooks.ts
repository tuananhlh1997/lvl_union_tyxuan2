import { useQuery, useMutation } from '@tanstack/react-query'
import { getContractTypesApi, createContractTypeApi, updateContractTypeApi, deleteContractTypeApi, type ContractType } from './api'

export const useContractTypes = () => {
  return useQuery({
    queryKey: ['contractTypes'],
    queryFn: async () => {
      const res = await getContractTypesApi()
      return res.data?.data || []
    },
  })
}

// Không invalidateQueries - parent component sẽ xử lý optimistic update
export const useCreateContractType = () => {
  return useMutation({
    mutationFn: (data: Omit<ContractType, 'modified_Date'>) => createContractTypeApi(data),
  })
}

// Không invalidateQueries - parent component sẽ xử lý optimistic update
export const useUpdateContractType = () => {
  return useMutation({
    mutationFn: ({ contractTypeId, data }: { contractTypeId: string; data: Omit<ContractType, 'modified_Date'> }) =>
      updateContractTypeApi(contractTypeId, data),
  })
}

// Không invalidateQueries - parent component sẽ xử lý optimistic update
export const useDeleteContractType = () => {
  return useMutation({
    mutationFn: (contractTypeId: string) => deleteContractTypeApi(contractTypeId),
    onError: (error) => {
      throw error
    },
  })
}
