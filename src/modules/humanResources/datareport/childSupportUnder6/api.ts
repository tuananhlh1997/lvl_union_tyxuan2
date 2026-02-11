import { axiosInstance } from "@/shared/axios";
import type { ApiResponse } from "@/modules/auth/auth-type";

export interface ChildSupportPersonInfo {
    person_ID: string;
    ngay: number;
    thangnam: string;
    person_Name: string;
    nV_GIOITINH: string;
    date_Born_Baby: string;
    date_Come_In: string;
    department_Current: string;
    factory: string;
    start_Date: string;
    expiration_Date: string;
    tuoi: number;
    thangtuoi: number;
    sotientc: number;
    socon: number;
    chK_SANHDOI: boolean;
    remark: string;
}

// Interface cho API person-info response
export interface PersonInfoDetail {
    ngaysanhcon: string;
    ngayHetHan: string;
    socon: number;
    noiDungSoCon: string;
    tuoi: number;
    ma: string;
    ten: string;
    donvi: string;
    madv: string;
    ngaykyhd: string;
    xuong: string;
    factory: string;
    nV_GIOITINH: string;
}

export interface ChildSupportSearchRequest {
    month: string;  // ISO date string
    isMonth: boolean;  // true = filter by month, false = get all
}

export interface AddChildSupportRequest {
    ngaysanhcon: string;      // ISO date string
    ngayhethantc: string;     // ISO date string
    ngaynhaptc: string;       // ISO date string
    is_Twin: boolean;
    number_Twin: number;
    reMark: string;
    sothe: string;
}

export interface DeleteChildSupportRequest {
    sothe: string;
    ngaysanhcon: string;  // ISO date string
}

export interface NotDateBornBabyRequest {
    thangnam: string;  // ISO date string
}

export interface MonthlyChildSupportRequest {
    donViTam: boolean;
    thangnam: string;
}

export interface UpdateChildSupportRequest {
    ngaysanhcon: string;
    ngayhethantc: string;
    ngaynhaptc: string;
    is_Twin: boolean;
    number_Twin: number;
    reMark: string;
}

export interface MonthlyChildSupportItem {
    person_ID: string;
    person_Name: string;
    nV_GioiTinh: string;
    department_Current: string;
    month_Year: string;
    ngayNhap: string;
    date_Born_Baby: string;
    expiration_Date: string;
    tuoi: string;
    thangtuoi: string;
    socoN_SD: string;
    chK_SANHDOI: string;
    sotientc: string;
    sotienduochuong: number;
    hdNgayKy: string;
    daky: string;
}

export interface NotDateBornBabyItem {
    person_Serial_Key: string;
    person_Name: string;
    department_Current: string;
    date_Come_In: string;
    from_Date: string;
    to_Date: string;
    ghichu: string;
}

export const childSupportUnder6API = {
    search: async (params: ChildSupportSearchRequest): Promise<ApiResponse<ChildSupportPersonInfo[]>> => {
        const response = await axiosInstance.post<ApiResponse<ChildSupportPersonInfo[]>>(
            "/Report/DataChildSupportUnder6YearsOld/search",
            params
        );
        return response.data;
    },

    getPersonInfo: async (personId: string): Promise<ApiResponse<PersonInfoDetail[]>> => {
        const response = await axiosInstance.get<ApiResponse<PersonInfoDetail[]>>(
            `/Report/DataChildSupportUnder6YearsOld/person-info/${personId}`
        );
        return response.data;
    },

    add: async (data: AddChildSupportRequest): Promise<ApiResponse<any>> => {
        const response = await axiosInstance.post<ApiResponse<any>>(
            "/Report/DataChildSupportUnder6YearsOld",
            data
        );
        return response.data;
    },

    delete: async (data: DeleteChildSupportRequest): Promise<ApiResponse<any>> => {
        const response = await axiosInstance.delete<ApiResponse<any>>(
            "/Report/DataChildSupportUnder6YearsOld",
            { data }
        );
        return response.data;
    },

    getNotDateBornBaby: async (params: NotDateBornBabyRequest): Promise<ApiResponse<NotDateBornBabyItem[]>> => {
        const response = await axiosInstance.post<ApiResponse<NotDateBornBabyItem[]>>(
            "/Report/DataChildSupportUnder6YearsOld/not-date-born-baby",
            params
        );
        return response.data;
    },

    getMonthlyChildSupport: async (params: MonthlyChildSupportRequest): Promise<ApiResponse<MonthlyChildSupportItem[]>> => {
        const response = await axiosInstance.post<ApiResponse<MonthlyChildSupportItem[]>>(
            "/Report/DataChildSupportUnder6YearsOld/ds-tro-cap",
            params
        );
        return response.data;
    },

    update: async (personId: string, data: UpdateChildSupportRequest): Promise<ApiResponse<any>> => {
        const response = await axiosInstance.put<ApiResponse<any>>(
            `/Report/DataChildSupportUnder6YearsOld/${personId}`,
            data
        );
        return response.data;
    },

    transferChildSupport: async (data: MonthlyChildSupportRequest): Promise<ApiResponse<any>> => {
        const response = await axiosInstance.post<ApiResponse<any>>(
            "/Report/DataChildSupportUnder6YearsOld/chuyen-tro-cap",
            data
        );
        return response.data;
    },

    exportExcel: async (data: ChildSupportPersonInfo[]): Promise<void> => {
        const response = await axiosInstance.post(
            "/Report/DataChildSupportUnder6YearsOld/export-excel",
            { data },
            { responseType: "blob" }
        );
        const url = window.URL.createObjectURL(new Blob([response.data]));
        const link = document.createElement("a");
        link.href = url;
        const now = new Date();
        const timestamp = `${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, '0')}${String(now.getDate()).padStart(2, '0')}_${String(now.getHours()).padStart(2, '0')}${String(now.getMinutes()).padStart(2, '0')}${String(now.getSeconds()).padStart(2, '0')}`;
        link.setAttribute("download", `TreConDuoi6Tuoi_${timestamp}.xlsx`);
        document.body.appendChild(link);
        link.click();
        link.parentNode?.removeChild(link);
    },

    getChildSupportUnder6YearsOld: async (params: ChildSupportUnder6Request): Promise<ApiResponse<ChildSupportUnder6Item[]>> => {
        const response = await axiosInstance.post<ApiResponse<ChildSupportUnder6Item[]>>(
            "/Report/DataChildSupportUnder6YearsOld/xem-tro-cap-con-6-tuoi",
            params
        );
        return response.data;
    },

    getFactories: async (): Promise<ApiResponse<FactoryItem[]>> => {
        const response = await axiosInstance.get<ApiResponse<FactoryItem[]>>(
            "/Department/factory"
        );
        return response.data;
    },

    getChildSupportExpiration: async (params: ChildSupportExpirationRequest): Promise<ApiResponse<ChildSupportExpirationItem[]>> => {
        const response = await axiosInstance.post<ApiResponse<ChildSupportExpirationItem[]>>(
            "/Report/DataChildSupportUnder6YearsOld/xem-het-han-huong-tro-cap",
            params
        );
        return response.data;
    },
    getChildSupportResigned: async (year?: number): Promise<ApiResponse<ChildSupportResignedItem[]>> => {
        const response = await axiosInstance.get<ApiResponse<ChildSupportResignedItem[]>>(
            "/Report/DataChildSupportUnder6YearsOld/xem-huong-tro-cap-thoi-viec",
            { params: year ? { year } : {} }
        );
        return response.data;
    },
};

export interface FactoryItem {
    factory: string;
}

export interface ChildSupportExpirationRequest {
    year: number;
    factory: string;
}

export interface ChildSupportExpirationItem {
    person_ID: string;
    thanghethan: string;
    department_ID: string;
    department_Name: string;
    person_Name: string;
    date_Born_Baby: string;
    expiration_Date: string;
    tuoi: string;
    thangtuoi: string;
    factory: string;
    date_Come_In: string;
    signed_Contract_Date: string;
    tientc: number;
}

export interface ChildSupportResignedItem {
    person_ID: string;
    person_Name: string;
    date_Born_Baby: string;
    date_Come_In: string;
    signed_Contract_Date: string;
    department_ID: string;
    department_Old_ID: string;
    factory: string;
    tuoi: string;
    thangtuoi: string;
    expiration_Date: string;
    date_Quit_Company: string;
    tientc: number;
    socon: number;
}

export interface ChildSupportUnder6Item {
    person_id?: string;
    ngaynhap?: string;
    thangnam?: string;
    person_name?: string;
    date_come_in?: string;
    department_current?: string;
    factory?: string;
    date_born_baby?: string;
    exporation_date?: string;
    hdNgayKy?: string;
    tuoi?: number;
    thangtuoi?: number;
    sotientc?: number;
    chK_SANHDOI?: string;
    ts?: string | number;
    remark?: string;

    // Summary fields
    dmdonvitrocap?: string;
    department_Name?: string;
    department_Current?: string;
    tongsl1c?: number;
    tongsl2c?: number;
    tongsd?: number;
    tongcon?: number;
    tongtien?: number;
    tongtieN_BOTS?: number;
}

export interface ChildSupportUnder6Request {
    ngay: string;
    factory: string;
    isChiTiet: boolean;
    isNgayHienTai: boolean;
}
