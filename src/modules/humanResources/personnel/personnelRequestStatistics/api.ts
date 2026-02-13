import { axiosInstance } from "@/shared/axios";

export interface StatReqAddPersonnelItem {
    so: string;
    donvidenghi: string;
    donvinhan: string;
    naM_BIENCHE: number;
    nU_BIENCHE: number;
    naM_THUCTE: number;
    nU_THUCTE: number;
    songuoidenghi: number;
    trinhdovanhoa: string;
    thoigian: string; // ISO Date String
    ghichu: string;
    chukY_NHANSU: string;
    chukY_CHUQUAN: string;
    maiso: string;
    teN_BGD: string;
    chukY_BGD: string;
    teN_CHUQUANCAONHATXV: string;
    chukY_CHUQUANCAONHATXV: string;
    teN_CHUQUANCAONHATXV1: string;
    chukY_CHUQUANCAONHATXV1: string;
    teN_CHUQUANBOPHAN: string;
    chukY_CHUQUANBOPHAN: string;
    teN_CHUQUANDONVI: string;
    chukY_CHUQUANDONVI: string;
    teN_DENGHI: string;
    ngaytao: string; // ISO Date String
}

export interface StatReqAddPersonnelPayload {
    thang: string | null;
    tuNgay: string | null;
    denNgay: string | null;
    donVi: string;
}

export interface DepartmentItem {
    department_ID: string;
    department_Name: string;
}

export const executeStatReqAddPersonnel = async (params: StatReqAddPersonnelPayload): Promise<StatReqAddPersonnelItem[]> => {
    console.log('API Params:', params);
    const response = await axiosInstance.post<any>(
        "/Person/Person/StatReqAddPersonnel/list",
        params
    );
    console.log('API Response:', response.data);
    return Array.isArray(response.data) ? response.data : (response.data?.data || []);
};

export const fetchDepartments = async (): Promise<DepartmentItem[]> => {
    const response = await axiosInstance.get<any>("/Department");
    return Array.isArray(response.data) ? response.data : (response.data?.data || []);
};
