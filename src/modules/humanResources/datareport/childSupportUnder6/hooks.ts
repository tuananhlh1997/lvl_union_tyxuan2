import { useMutation, useQuery } from '@tanstack/react-query';
import { childSupportUnder6API, type ChildSupportPersonInfo, type ChildSupportSearchRequest, type AddChildSupportRequest, type MonthlyChildSupportRequest, type UpdateChildSupportRequest, type ChildSupportUnder6Request, type ChildSupportExpirationRequest } from './api';

export const useChildSupportSearch = () =>
    useMutation({
        mutationFn: (params: ChildSupportSearchRequest) => childSupportUnder6API.search(params),
    });

export const useExportChildSupportExcel = () =>
    useMutation({
        mutationFn: (data: ChildSupportPersonInfo[]) => childSupportUnder6API.exportExcel(data),
    });

export const useGetPersonInfo = () =>
    useMutation({
        mutationFn: (personId: string) => childSupportUnder6API.getPersonInfo(personId),
    });

export const useAddChildSupport = () =>
    useMutation({
        mutationFn: (data: AddChildSupportRequest) => childSupportUnder6API.add(data),
    });

export const useGetMonthlyChildSupport = () =>
    useMutation({
        mutationFn: (params: MonthlyChildSupportRequest) => childSupportUnder6API.getMonthlyChildSupport(params),
    });

export const useUpdateChildSupport = () =>
    useMutation({
        mutationFn: ({ personId, data }: { personId: string; data: UpdateChildSupportRequest }) => childSupportUnder6API.update(personId, data),
    });

export const useTransferChildSupport = () =>
    useMutation({
        mutationFn: (data: MonthlyChildSupportRequest) => childSupportUnder6API.transferChildSupport(data),
    });

export const useGetChildSupportUnder6YearsOld = () =>
    useMutation({
        mutationFn: (params: ChildSupportUnder6Request) => childSupportUnder6API.getChildSupportUnder6YearsOld(params),
    });

export const useGetChildSupportExpiration = () =>
    useMutation({
        mutationFn: (params: ChildSupportExpirationRequest) => childSupportUnder6API.getChildSupportExpiration(params),
    });

export const useGetChildSupportResigned = () =>
    useMutation({
        mutationFn: (year?: number) => childSupportUnder6API.getChildSupportResigned(year),
    });

export const useGetFactories = () =>
    useQuery({
        queryKey: ['factories'],
        queryFn: childSupportUnder6API.getFactories,
    });
