import { axiosInstance } from '@/shared/axios'

export interface LaborReferralRequest {
    ngay: string; // YYYY-MM-DD
}

export interface LaborReferralItem {
    sothe: string;
    hoten: string;
    donvi: string;
    gioitinh: string;
    staying_Address: string;
    trinhdo: string;
    ngayvao: string;
    sothE_GIOITHIEU: string; // Likely sothe_GIOITHIEU or sothE_GIOITHIEU from JSON
    hoteN_GIOITHIEU: string;
    donvI_GIOITHIEU: string;
    ketqua: string;
    congdoan: string;
    nguyenvong: string;
}

export const laborReferralApi = {
    getData: async (params: LaborReferralRequest) => {
        const response = await axiosInstance.post<{ success: boolean; message: string; messageVi: string; data: LaborReferralItem[] }>(
            '/Person/Person/DataEmpReferral',
            params
        )
        return response.data
    },

    upsert: async (data: UpsertLaborReferralRequest) => {
        const response = await axiosInstance.post<{ success: boolean; message: string; messageVi: string }>(
            '/Person/Person/DataEmpReferral/Upsert',
            data
        )
        return response.data
    },
    delete: async (personId: string, date: string) => {
        const response = await axiosInstance.delete<{ success: boolean; message: string; messageVi: string }>(
            `/Person/Person/DataEmpReferral/${personId}/${date}`
        )
        return response.data
    },
    getStatisticsByFactory: async (data: LaborReferralStatisticsRequest) => {
        const response = await axiosInstance.post<{ success: boolean; message: string; messageVi: string; data: LaborReferralStatisticsItem[] }>(
            '/Person/Person/DataEmpReferral/statistics-by-factory',
            data
        )
        return response.data
    },
    getStatisticsByDepartment: async (data: LaborReferralStatisticsRequest) => {
        const response = await axiosInstance.post<{ success: boolean; message: string; messageVi: string; data: LaborReferralStatisticsItem[] }>(
            '/Person/Person/DataEmpReferral/statistics-by-department',
            data
        )
        return response.data
    },
    getSummaryStatistics: async (data: LaborReferralStatisticsRequest) => {
        const response = await axiosInstance.post<{ success: boolean; message: string; messageVi: string; data: LaborReferralSummaryItem[] }>(
            '/Person/Person/DataEmpReferral/summary-statistics',
            data
        )
        return response.data
    },
    getPersonDetails: async (personId: string) => {
        const response = await axiosInstance.get<{ success: boolean; message: string; messageVi: string; data: ReferralPersonDetail }>(
            `/Common/person/${personId}`
        )
        return response.data
    }
}

export interface ReferralPersonDetail {
    person_ID: string;
    person_Name: string;
    department_Current: string;
}



export interface UpsertLaborReferralRequest {
    person_ID_Referral: string;
    workmanship_Results: string;
    skilled_Process: string;
    wish: string;
    input_Date: string; // ISO String
    month_Year: string; // ISO String
    person_ID: string;
}

export interface LaborReferralStatisticsRequest {
    thang?: string | null
    tuNgay?: string | null
    denNgay?: string | null
}

export interface LaborReferralStatisticsItem {
    xuong: string
    slgioithieu: number
    tyle: number
    donvi?: string // Potential field for department stats
}

export interface LaborReferralSummaryItem {
    person_Serial_Key: string
    person_Name: string
    department_Current: string
    gender: string
    education: string
    date_Come_In: string
    person_ID_Referral: string
    person_Name1: string // Recommender Name?
    department_Current_Referral: string
    workmanship_Results: string
    skilled_Process: string
    wish: string
}
