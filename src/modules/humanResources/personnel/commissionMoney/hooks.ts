import { useMutation } from "@tanstack/react-query";
import { getCommissionMoneyList, updateCommissionMoney, importCommissionExcel, deleteCommissionMoney, type CommissionMoneyRequest, type UpdateCommissionRequest, type DeleteCommissionRequest } from "./api";

export const useGetCommissionMoneyList = () => {
    return useMutation({
        mutationFn: (params: CommissionMoneyRequest) => getCommissionMoneyList(params),
    });
};

export const useUpdateCommissionMoney = () => {
    return useMutation({
        mutationFn: (data: UpdateCommissionRequest) => updateCommissionMoney(data),
    });
};

export const useImportCommissionExcel = () => {
    return useMutation({
        mutationFn: ({ file, yearmonth }: { file: File; yearmonth: string }) => importCommissionExcel(file, yearmonth),
    });
};

export const useDeleteCommissionMoney = () => {
    return useMutation({
        mutationFn: (data: DeleteCommissionRequest) => deleteCommissionMoney(data),
    });
};
