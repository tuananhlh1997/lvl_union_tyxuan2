import { axiosInstance } from "@/shared/axios";

export interface TaxRegistrationBankCardPayload {
    chkDenThang: boolean;
    fromDate: string;
    toDate: string;
}

export interface TaxRegistrationBankCardItem {
    sothe: string;
    hoten: string;
    ngaysinh: string;
    gioitinH_NAM: string;
    gioitinH_NU: string;
    quoctich: string;
    cmnd: string;
    cccd: string;
    iD_TONG: string;
    ngaycap: string;
    noicap: string;
    sonhA_TT: string;
    xA_TT: string;
    huyeN_TT: string;
    tinH_TT: string;
    sdt: string;
    tinH_QQ: string;
    diachI_TT: string;
}

export interface TaxRegistrationBankCardReportPayload {
    data: {
        sothe: string;
        hoten: string;
        ngaysinh: string;
        tinH_QQ: string;
        diachI_TT: string;
        ngaycap: string;
        noicap: string;
        sdt: string;
        id: string; // Map from iD_TONG
    }[];
}

export const executeTaxRegistrationBankCard = async (params: TaxRegistrationBankCardPayload) => {
    const response = await axiosInstance.post<TaxRegistrationBankCardItem[]>(
        "/Person/Person/TaxRegistrationBankCard",
        params
    );
    return response.data;
};

export const generateTaxRegistrationBankCardReport = async (payload: TaxRegistrationBankCardReportPayload) => {
    const response = await axiosInstance.post(
        "/Person/Person/TaxRegistrationBankCard/generate-report",
        payload,
        {
            responseType: 'blob'
        }
    );
    return response;
};
