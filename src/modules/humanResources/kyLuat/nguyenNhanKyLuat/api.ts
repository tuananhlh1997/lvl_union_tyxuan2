import { axiosInstance } from "@/shared/axios";
import { useAuthStore } from "@/modules/auth/authStore";
import type { ApiResponse } from "@/modules/auth/auth-type";

export interface ReasonDiscipline {
  reason_ID: string;
  reason_Name: string;
  remark: string | null;
  order_: number;
  user_ID: string;
  modified_Date: string;
}

export interface ReasonDisciplineRequest {
  reason_ID: string;
  reason_Name: string;
  remark?: string | null;
  order_?: number;
}

export interface ReasonDisciplineExport {
  reason_ID: string;
  reason_Name: string;
  remark: string | null;
  order_: number;
}

export const reasonDisciplineAPI = {
  getAll: async (): Promise<ApiResponse<ReasonDiscipline[]>> => {
    const response = await axiosInstance.get<ApiResponse<ReasonDiscipline[]>>(
      "/person/discipline/ReasonDiscipline"
    );
    return response.data;
  },

  create: async (data: ReasonDisciplineRequest): Promise<ApiResponse<ReasonDiscipline>> => {
    const user = useAuthStore.getState().user;
    const response = await axiosInstance.post<ApiResponse<ReasonDiscipline>>(
      "/person/discipline/ReasonDiscipline",
      {
        reason_ID: data.reason_ID,
        reason_Name: data.reason_Name,
        remark: data.remark || null,
        order_: data.order_ || 0,
        user_ID: user?.user_ID || "",
      }
    );
    return response.data;
  },

  update: async (
    reason_ID: string,
    data: ReasonDisciplineRequest
  ): Promise<ApiResponse<ReasonDiscipline>> => {
    const user = useAuthStore.getState().user;
    const response = await axiosInstance.put<ApiResponse<ReasonDiscipline>>(
      `/person/discipline/ReasonDiscipline/${reason_ID}`,
      {
        reason_Name: data.reason_Name,
        remark: data.remark || null,
        order_: data.order_ || 0,
        user_ID: user?.user_ID || "",
      }
    );
    return response.data;
  },

  delete: async (reason_ID: string): Promise<ApiResponse> => {
    const response = await axiosInstance.delete<ApiResponse>(
      `/person/discipline/ReasonDiscipline/${reason_ID}`
    );
    return response.data;
  },

  exportExcel: async (data: ReasonDisciplineExport[]): Promise<void> => {
    const response = await axiosInstance.post(
      "/person/discipline/ReasonDiscipline/export-excel",
      { data },
      { responseType: "blob" }
    );
    const url = window.URL.createObjectURL(new Blob([response.data]));
    const link = document.createElement("a");
    link.href = url;
    const now = new Date();
    const timestamp = `${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, '0')}${String(now.getDate()).padStart(2, '0')}_${String(now.getHours()).padStart(2, '0')}${String(now.getMinutes()).padStart(2, '0')}${String(now.getSeconds()).padStart(2, '0')}`;
    link.setAttribute("download", `NguyenNhanKyLuat_${timestamp}.xlsx`);
    document.body.appendChild(link);
    link.click();
    link.parentNode?.removeChild(link);
  },
};
