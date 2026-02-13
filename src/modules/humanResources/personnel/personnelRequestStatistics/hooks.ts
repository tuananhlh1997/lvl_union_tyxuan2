import { useMutation, useQuery } from '@tanstack/react-query';
import { executeStatReqAddPersonnel, fetchDepartments, type StatReqAddPersonnelPayload, type StatReqAddPersonnelItem } from './api';

export const useExecuteStatReqAddPersonnel = () => {
    return useMutation<StatReqAddPersonnelItem[], Error, StatReqAddPersonnelPayload>({
        mutationFn: (payload: StatReqAddPersonnelPayload) => executeStatReqAddPersonnel(payload),
    });
};

export const useDepartments = () => {
    return useQuery({
        queryKey: ['departments'],
        queryFn: fetchDepartments,
        staleTime: 10 * 60 * 1000,
    });
};
