import { useMutation, useQuery } from "@tanstack/react-query";
import { getUpdateTaxBankNumberList, getUpdateTaxBankNumberDetail, saveUpdateTaxBankNumber, importExcelSTK, importExcelMST, type UpdateTaxBankNumberPayload } from "./api";

// Query keys
export const UPDATE_TAX_BANK_NUMBER_KEYS = {
    all: ['updateTaxBankNumber'] as const,
    list: (params: UpdateTaxBankNumberPayload) => [...UPDATE_TAX_BANK_NUMBER_KEYS.all, 'list', params] as const,
    detail: (id: string) => [...UPDATE_TAX_BANK_NUMBER_KEYS.all, 'detail', id] as const,
};

// Hook for listing
export const useUpdateTaxBankNumberList = (enabled = false, params?: UpdateTaxBankNumberPayload) => {
    return useMutation({
        mutationFn: (searchParams: UpdateTaxBankNumberPayload) => getUpdateTaxBankNumberList(searchParams),
        // If query based:
        // queryKey: UPDATE_TAX_BANK_NUMBER_KEYS.list(params!),
        // queryFn: () => getUpdateTaxBankNumberList(params!),
        // enabled: enabled && !!params
    });
};

// Usually the list page uses mutation for explicit search button clicks
export const useSearchUpdateTaxBankNumber = () => {
    return useMutation({
        mutationFn: getUpdateTaxBankNumberList
    });
};

// Hook for fetching single item details
export const useUpdateTaxBankNumberDetail = (id: string, enabled = false) => {
    return useQuery({
        queryKey: UPDATE_TAX_BANK_NUMBER_KEYS.detail(id),
        queryFn: () => getUpdateTaxBankNumberDetail(id),
        enabled: enabled && !!id
    });
};

// Hook for saving updates
export const useSaveUpdateTaxBankNumber = () => {
    return useMutation({
        mutationFn: ({ id, data }: { id: string, data: any }) => saveUpdateTaxBankNumber(id, data)
    });
};

// Hook for importing Excel STK
export const useImportExcelSTK = () => {
    return useMutation({
        mutationFn: (file: File) => importExcelSTK(file)
    });
};

// Hook for importing Excel MST
export const useImportExcelMST = () => {
    return useMutation({
        mutationFn: (file: File) => importExcelMST(file)
    });
};
