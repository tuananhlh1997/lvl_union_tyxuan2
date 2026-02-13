import { useMutation } from '@tanstack/react-query';
import {
    executeTaxRegistrationBankCard,
    generateTaxRegistrationBankCardReport,
    type TaxRegistrationBankCardPayload,
    type TaxRegistrationBankCardReportPayload
} from './api';

export const useExecuteTaxRegistrationBankCard = () => {
    return useMutation({
        mutationFn: (params: TaxRegistrationBankCardPayload) => executeTaxRegistrationBankCard(params)
    });
};

export const useGenerateTaxRegistrationBankCardReport = () => {
    return useMutation({
        mutationFn: (payload: TaxRegistrationBankCardReportPayload) => generateTaxRegistrationBankCardReport(payload)
    });
};
