import { axiosInstance } from "@/shared/axios";

export interface SalaryStatisticsItem {
    sothe: string;
    hoten: string;
    ngayvao: string;
    donvi: string;
    trinhdo: string;
    chuyenmon: string;
    bangtotnghiep: string;
    ngoaingu: string;
    phanloailuong: string;
    ghichu: string;
}

export interface SalaryStatisticsRequest {
    month: string;
    isNV: boolean;
}

export interface CreateSalaryStatisticsRequest {
    department_ID: string;
    diploma: string;
    language: string;
    type_Salary: string;
    remark: string;
    stage: string;
    detail: string;
    rating_Criteria: string; // Ensure this is the correct field name
    seniority_Salary: string;
    salary_Apply: string;
    person_serial_key: string;
    month_Year: string;
    type: string;
    expected_Department?: string;
    education_Level?: string;
}

export interface BasicInfoItem {
    person_serial_key: string;
    person_name: string;
    department_current: string;
    date_come_in: string;
    qualification_Name: string;
    education_Name: string;
}

export const getSalaryStatisticsList = async (params: SalaryStatisticsRequest) => {
    const response = await axiosInstance.post<{ data: SalaryStatisticsItem[] }>(
        "/Person/Person/ReportSalaryStatisticsCBCNV/list",
        params
    );
    return response.data;
};

export const getBasicInfo = async (id: string) => {
    const response = await axiosInstance.get<{ data: BasicInfoItem[] }>(
        `/Person/Person/ReportSalaryStatisticsCBCNV/basic-info/${id}`
    );
    return response.data.data;
};

export const createSalaryStatistics = async (data: CreateSalaryStatisticsRequest) => {
    const response = await axiosInstance.post(
        "/Person/Person/ReportSalaryStatisticsCBCNV/create",
        data
    );
    return response.data;
};
