import { useQuery } from '@tanstack/react-query'
import { getNonMembersApi, getJoinedMembersApi } from './api'

export const useNonMembers = (enabled: boolean = true) => {
    return useQuery({
        queryKey: ['union-enrollment', 'non-members'],
        queryFn: async () => {
            const response = await getNonMembersApi()
            console.log('Non-members API response:', response.data.data)
            return response.data.data
        },
        enabled,
        refetchOnWindowFocus: false,
        staleTime: 5 * 60 * 1000,
    })
}

export const useJoinedMembers = (enabled: boolean = true) => {
    return useQuery({
        queryKey: ['union-enrollment', 'joined-members'],
        queryFn: async () => {
            const response = await getJoinedMembersApi()
            return response.data.data
        },
        enabled,
        refetchOnWindowFocus: false,
        staleTime: 5 * 60 * 1000,
    })
}
