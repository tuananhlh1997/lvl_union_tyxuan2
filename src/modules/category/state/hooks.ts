import { useQuery, useMutation } from '@tanstack/react-query'
import { getStatesApi, createStateApi, updateStateApi, deleteStateApi, type State } from './api'

export const useStates = () => {
  return useQuery({
    queryKey: ['states'],
    queryFn: async () => {
      const res = await getStatesApi()
      return res.data?.data || []
    },
  })
}

export const useCreateState = () => {
  return useMutation({
    mutationFn: (data: Omit<State, 'modified_Date' | 'state_Serial_Key'>) => createStateApi(data),
  })
}

export const useUpdateState = () => {
  return useMutation({
    mutationFn: ({ stateKey, data }: { stateKey: string; data: Omit<State, 'modified_Date' | 'state_Serial_Key'> }) =>
      updateStateApi(stateKey, data),
  })
}

export const useDeleteState = () => {
  return useMutation({
    mutationFn: (stateKey: string) => deleteStateApi(stateKey),
    onError: (error) => {
      throw error
    },
  })
}
