import { useMutation, useQuery } from '@tanstack/react-query';
import { directIndirectStatisticsAPI, type DirectIndirectStatisticsSearchRequest } from './api';

export const useDirectIndirectStatisticsSearch = () =>
    useMutation({
        mutationFn: (params: DirectIndirectStatisticsSearchRequest) => directIndirectStatisticsAPI.search(params),
    });

export const useGetReportTypes = () =>
    useQuery({
        queryKey: ['direct-indirect-report-types'],
        queryFn: directIndirectStatisticsAPI.getReportTypes,
    });

export const useCreateStatistics = () =>
    useMutation({
        mutationFn: (data: { ngayLayDL: string }) => directIndirectStatisticsAPI.create(data),
    });
