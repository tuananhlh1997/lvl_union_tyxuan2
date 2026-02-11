import { useMutation, useQuery } from '@tanstack/react-query'
import { laborReferralApi, type LaborReferralRequest, type UpsertLaborReferralRequest, type LaborReferralStatisticsRequest } from './api'

export const useGetLaborReferral = () =>
    useMutation({
        mutationFn: (params: LaborReferralRequest) => laborReferralApi.getData(params),
    })



export const useUpdateLaborReferral = () =>
    useMutation({
        mutationFn: (data: UpsertLaborReferralRequest) => laborReferralApi.upsert(data),
    })

export const useDeleteLaborReferral = () =>
    useMutation({
        mutationFn: ({ personId, date }: { personId: string; date: string }) => laborReferralApi.delete(personId, date),
    })

export const useGetReferralPersonDetails = (personId: string) =>
    useQuery({
        queryKey: ['referralPerson', personId],
        queryFn: () => laborReferralApi.getPersonDetails(personId),
        enabled: !!personId && personId.length >= 3,
        retry: false,
    })

export const useGetLaborReferralStatisticsFactory = () =>
    useMutation({
        mutationFn: (data: LaborReferralStatisticsRequest) => laborReferralApi.getStatisticsByFactory(data),
    })

export const useGetLaborReferralStatisticsDepartment = () =>
    useMutation({
        mutationFn: (data: LaborReferralStatisticsRequest) => laborReferralApi.getStatisticsByDepartment(data),
    })

export const useGetLaborReferralSummaryStatistics = () =>
    useMutation({
        mutationFn: (data: LaborReferralStatisticsRequest) => laborReferralApi.getSummaryStatistics(data),
    })
