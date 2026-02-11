import { axiosInstance } from "@/shared/axios";
import type { ApiResponse } from "@/modules/auth/auth-type";

export interface DirectIndirectStatisticsItem {
    x_MA_: string;
    xuongtenhoa: string;
    cntructiep: string;
    ptcntructiep: string;
    cngiantiep: string;
    ptcngiantiep: string;
    tongcn: string;
    khu?: string;
    loai?: string;
    department_Name?: string;
    // Fields for Type 2 and 3
    person_Serial_Key?: string;
    person_Name?: string;
    date_Come_In?: string;
    gender?: string;
    education_Name?: string;
    position_ID?: string;
    department_ID?: string;
    factory?: string;
    signing_Date?: string;
    expiration_Date?: string;
    namThamNien?: number;
    thangThamNien?: number;
    job_Serial_Key?: string;
    job_Name?: string;
    loai_TTCV?: string;
    job_Toxic?: string;
}

export interface DirectIndirectStatisticsSearchRequest {
    typeReport: number;
    ngayXet: string;
    isWork: boolean;
}

export interface ReportType {
    key: number;
    value: string;
}

export interface CreateDirectIndirectStatisticsRequest {
    ngayLayDL: string;
}

export const directIndirectStatisticsAPI = {
    search: async (params: DirectIndirectStatisticsSearchRequest): Promise<ApiResponse<DirectIndirectStatisticsItem[]>> => {
        const response = await axiosInstance.post<ApiResponse<DirectIndirectStatisticsItem[]>>(
            "/Report/DataStatisticalDirectIndirect/search",
            params
        );
        return response.data;
    },

    getReportTypes: async (): Promise<ApiResponse<ReportType[]>> => {
        const response = await axiosInstance.get<ApiResponse<ReportType[]>>(
            "/Report/DataStatisticalDirectIndirect/type_report"
        );
        return response.data;
    },

    create: async (data: CreateDirectIndirectStatisticsRequest): Promise<ApiResponse<any>> => {
        const response = await axiosInstance.post<ApiResponse<any>>(
            "/Report/DataStatisticalDirectIndirect/create",
            data
        );
        return response.data;
    }
};
