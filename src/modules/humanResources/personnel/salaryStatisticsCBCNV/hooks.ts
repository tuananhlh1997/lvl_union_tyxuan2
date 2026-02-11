import { useMutation, useQuery } from "@tanstack/react-query";
import {
    getSalaryStatisticsList,
    type SalaryStatisticsRequest,
    type CreateSalaryStatisticsRequest,
    createSalaryStatistics,
    getBasicInfo
} from "./api";

export const useGetSalaryStatisticsList = () => {
    return useMutation({
        mutationFn: (params: SalaryStatisticsRequest) => getSalaryStatisticsList(params),
    });
};

export const useCreateSalaryStatistics = () => {
    return useMutation({
        mutationFn: (data: CreateSalaryStatisticsRequest) => createSalaryStatistics(data),
    });
};

export const useGetBasicInfo = (id: string, enabled: boolean) => {
    return useQuery({
        queryKey: ["salaryStatistics", "basicInfo", id],
        queryFn: () => getBasicInfo(id),
        enabled: enabled,
        retry: false,
    });
};
