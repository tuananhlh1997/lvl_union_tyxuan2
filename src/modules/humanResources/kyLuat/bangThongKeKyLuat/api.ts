import { axiosInstance } from "@/shared/axios";
import type { ApiResponse } from "@/modules/auth/auth-type";

export interface PersonDiscipline {
  ngaybdkl: string;
  ngayktkl: string | null;
  soqd: string;
  sothe: string;
  hoten: string;
  donvicu: string;
  donvi: string;
  xuong: string;
  ngaybdthihanhkl: string;
  ngayktthihanhkl: string | null;
  hinhthuckl: string;
  nguyennhankl: string;
  lydo: string;
  lydotw: string;
  hinhthuccachchuc: string;
  hinhthuccachchuctw: string;
  viphamnqld: string;
  viphamnqldtw: string;
  iS_TAMHOAN: string;
  ngaybdtamhoan: string | null;
  ngaykttamhoan: string | null;
}

export interface PersonDisciplineSearchRequest {
  fromDate: string;
  toDate: string;
  getAll: boolean;
}

export interface PersonDisciplineCreateRequest {
  person_Serial_Key: string;
  discipline_ID: string;
  discipline_Start_Date: string;
  discipline_End_Date: string | null;
  reason_ID: string;
  discipline_Content: string;
  decided_Date: string;
  decided_Number: string;
  user_ID: string;
  disciplinary_Dismissal: string;
  disciplinary_Dismissal_TW: string;
  violation_Regulations: string;
  violation_Regulations_TW: string;
  discipline_Content_TW: string;
  decided_End_Date: string | null;
  is_Suspension: boolean;
  suspension_Start_Date: string | null;
  suspension_End_Date: string | null;
}

export interface PersonDisciplineUpdateRequest {
  discipline_ID: string;
  discipline_End_Date: string | null;
  reason_ID: string;
  discipline_Content: string;
  decided_Date: string;
  decided_Number: string;
  user_ID: string;
  disciplinary_Dismissal: string;
  disciplinary_Dismissal_TW: string;
  violation_Regulations: string;
  violation_Regulations_TW: string;
  discipline_Content_TW: string;
  decided_End_Date: string | null;
  is_Suspension: boolean;
  suspension_Start_Date: string | null;
  suspension_End_Date: string | null;
}

export interface PersonInfo {
  person_Serial_Key: string;
  person_Name: string;
  department_Old_ID: string;
  department_Current: string;
}

export interface ValidationCheckRequest {
  personSerialKey: string;
  disciplineDate: string;
}

export interface ValidationCheckResponse {
  isValid: boolean;
  violations: string[];
}

export interface DetailedStatisticsRequest {
  month: number;
  year: number;
}

export interface DetailedStatisticsItem {
  hinhthuc: string;
  stt: number;
  hoten: string;
  sothe: string;
  donvi: string;
  ngaykl: string;
  lydo: string;
  phantram: string;
}

export interface TypeStatisticsItem {
  stt: number;
  discipline_Name: string;
  tong: number;
  phantram: number;
}

export interface FactoryStatisticsItem {
  stt: number;
  factory: string;
  soluong: number;
  phantram: number;
}

export const personDisciplineAPI = {
  search: async (data: PersonDisciplineSearchRequest): Promise<ApiResponse<PersonDiscipline[]>> => {
    const response = await axiosInstance.post<ApiResponse<PersonDiscipline[]>>(
      "/person/discipline/PersonDiscipline/search",
      data
    );
    return response.data;
  },

  create: async (data: PersonDisciplineCreateRequest): Promise<ApiResponse<PersonDiscipline>> => {
    const response = await axiosInstance.post<ApiResponse<PersonDiscipline>>(
      "/person/discipline/PersonDiscipline",
      data
    );
    return response.data;
  },

  update: async (personSerialKey: string, disciplineStartDate: string, data: PersonDisciplineUpdateRequest): Promise<ApiResponse<PersonDiscipline>> => {
    const encodedDate = encodeURIComponent(disciplineStartDate);
    const response = await axiosInstance.put<ApiResponse<PersonDiscipline>>(
      `/person/discipline/PersonDiscipline/${personSerialKey}/${encodedDate}`,
      data
    );
    return response.data;
  },

  delete: async (personSerialKey: string, disciplineStartDate: string): Promise<ApiResponse<void>> => {
    const encodedDate = encodeURIComponent(disciplineStartDate);
    const response = await axiosInstance.delete<ApiResponse<void>>(
      `/person/discipline/PersonDiscipline/${personSerialKey}/${encodedDate}`
    );
    return response.data;
  },

  exportExcel: async (data: PersonDiscipline[]): Promise<void> => {
    const response = await axiosInstance.post(
      "/person/discipline/PersonDiscipline/export-excel",
      { data },
      { responseType: "blob" }
    );
    const url = window.URL.createObjectURL(new Blob([response.data]));
    const link = document.createElement("a");
    link.href = url;
    const now = new Date();
    const timestamp = `${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, '0')}${String(now.getDate()).padStart(2, '0')}_${String(now.getHours()).padStart(2, '0')}${String(now.getMinutes()).padStart(2, '0')}${String(now.getSeconds()).padStart(2, '0')}`;
    link.setAttribute("download", `BangThongKeKyLuat_${timestamp}.xlsx`);
    document.body.appendChild(link);
    link.click();
    link.parentNode?.removeChild(link);
  },

  getPersonInfo: async (personSerialKey: string): Promise<ApiResponse<PersonInfo>> => {
    const response = await axiosInstance.get<ApiResponse<PersonInfo>>(
      `/person/discipline/PersonDiscipline/person-info/${personSerialKey}`
    );
    return response.data;
  },

  checkValidation: async (data: ValidationCheckRequest): Promise<ApiResponse<ValidationCheckResponse>> => {
    const response = await axiosInstance.post<ApiResponse<ValidationCheckResponse>>(
      "/person/discipline/PersonDiscipline/check-validation",
      data
    );
    return response.data;
  },

  getDetailedStatistics: async (data: DetailedStatisticsRequest): Promise<ApiResponse<DetailedStatisticsItem[]>> => {
    const response = await axiosInstance.post<ApiResponse<DetailedStatisticsItem[]>>(
      "/person/discipline/PersonDiscipline/detailed-statistics",
      data
    );
    return response.data;
  },

  getTypeStatistics: async (data: DetailedStatisticsRequest): Promise<ApiResponse<TypeStatisticsItem[]>> => {
    const response = await axiosInstance.post<ApiResponse<TypeStatisticsItem[]>>(
      "/person/discipline/PersonDiscipline/type-statistics",
      data
    );
    return response.data;
  },

  getFactoryStatistics: async (data: DetailedStatisticsRequest): Promise<ApiResponse<FactoryStatisticsItem[]>> => {
    const response = await axiosInstance.post<ApiResponse<FactoryStatisticsItem[]>>(
      "/person/discipline/PersonDiscipline/factory-statistics",
      data
    );
    return response.data;
  },
  exportStatisticsExcel: async (data: {
    detailedData: DetailedStatisticsItem[];
    typeData: TypeStatisticsItem[];
    factoryData: FactoryStatisticsItem[];
    month: number;
    year: number;
  }): Promise<void> => {
    const response = await axiosInstance.post(
      "/person/discipline/PersonDiscipline/export-statistics-excel",
      data,
      { responseType: "blob" }
    );
    const url = window.URL.createObjectURL(new Blob([response.data]));
    const link = document.createElement("a");
    link.href = url;
    const now = new Date();
    const timestamp = `${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, '0')}${String(now.getDate()).padStart(2, '0')}_${String(now.getHours()).padStart(2, '0')}${String(now.getMinutes()).padStart(2, '0')}${String(now.getSeconds()).padStart(2, '0')}`;
    link.setAttribute("download", `ThongKeKyLuat_${timestamp}.xlsx`);
    document.body.appendChild(link);
    link.click();
    link.parentNode?.removeChild(link);
  },
};
