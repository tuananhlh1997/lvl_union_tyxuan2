import { useQuery, useMutation } from '@tanstack/react-query'
import { getForeignLanguagesApi, createForeignLanguageApi, updateForeignLanguageApi, deleteForeignLanguageApi, type ForeignLanguage } from './api'

export const useForeignLanguages = () => {
  return useQuery({
    queryKey: ['foreignLanguages'],
    queryFn: async () => {
      const res = await getForeignLanguagesApi()
      return res.data?.data || []
    },
  })
}

// Không invalidateQueries - parent component sẽ xử lý optimistic update
export const useCreateForeignLanguage = () => {
  return useMutation({
    mutationFn: (data: Omit<ForeignLanguage, 'modified_Date'>) => createForeignLanguageApi(data),
  })
}

// Không invalidateQueries - parent component sẽ xử lý optimistic update
export const useUpdateForeignLanguage = () => {
  return useMutation({
    mutationFn: ({ foreignLanguageId, data }: { foreignLanguageId: string; data: Omit<ForeignLanguage, 'modified_Date'> }) =>
      updateForeignLanguageApi(foreignLanguageId, data),
  })
}

// Không invalidateQueries - parent component sẽ xử lý optimistic update
export const useDeleteForeignLanguage = () => {
  return useMutation({
    mutationFn: (foreignLanguageId: string) => deleteForeignLanguageApi(foreignLanguageId),
    onError: (error) => {
      throw error
    },
  })
}
