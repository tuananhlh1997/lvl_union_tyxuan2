import { axiosInstance } from "@/shared/axios";

export interface CommissionMoneyItem {
    stNguoiGT: string;
    tenNguoiGT: string;
    bpNguoiGT: string;
    stNguoiDuocGT: string;
    tenNguoiDuocGT: string;
    bpNguoiDuocGT: string;
    ngayVaoCT: string;
    commission_Money: number;
}

export interface CommissionMoneyRequest {
    yearmonth: string;
}

export interface UpdateCommissionRequest {
    nguoiGT: string;
    nguoiDuocGT: string;
    tien: number;
    yearmonth: string;
}

export const getCommissionMoneyList = async (params: CommissionMoneyRequest) => {
    const response = await axiosInstance.post<{ data: CommissionMoneyItem[] }>(
        "/CalculateSalary/Order/DataCommissionMoney/list",
        params
    );
    return response.data;
};

export const updateCommissionMoney = async (data: UpdateCommissionRequest) => {
    const response = await axiosInstance.put<{ success: boolean; message: string; messageVi: string; data: any }>(
        "/CalculateSalary/Order/DataCommissionMoney/update",
        data
    );
    return response.data;
};

export interface ImportExcelResponse {
    success: boolean;
    message: string;
    messageVi: string;
    data: {
        success: boolean;
        totalRows: number;
        successCount: number;
        errorCount: number;
        errors: string[];
    };
}

export const importCommissionExcel = async (file: File, yearmonth: string) => {
    const formData = new FormData();
    formData.append('file', file);

    const response = await axiosInstance.post<ImportExcelResponse>(
        `/CalculateSalary/Order/DataCommissionMoney/excel-import?yearmonth=${yearmonth}`,
        formData,
        {
            headers: {
                'Content-Type': 'multipart/form-data',
            },
        }
    );
    return response.data;
};

export const downloadExcelTemplate = async () => {
    const response = await axiosInstance.get(
        "/CalculateSalary/Order/DataCommissionMoney/excel-template",
        {
            responseType: 'blob',
        }
    );
    return response;
};

export interface DeleteCommissionRequest {
    yearmonth: string;
    nguoiGT: string;
    nguoiDuocGT: string;
}

export const deleteCommissionMoney = async (data: DeleteCommissionRequest) => {
    const response = await axiosInstance.delete<{ success: boolean; message: string; messageVi: string }>(
        "/CalculateSalary/Order/DataCommissionMoney/delete",
        { data }
    );
    return response.data;
};
