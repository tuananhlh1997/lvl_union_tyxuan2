import { axiosInstance } from "@/shared/axios";
import { useAuthStore } from "@/modules/auth/authStore";
import type { ApiResponse } from "@/modules/auth/auth-type";

export interface Decided {
  decided_Serial_Key: string;
  decided_Name: string;
  remark: string | null;
  user_Serial_Key: string;
  modified_Date: string;
}

export interface DecidedRequest {
  decided_Serial_Key: string;
  decided_Name: string;
  remark?: string | null;
}

export interface DecidedExport {
  decided_Serial_Key: string;
  decided_Name: string;
  remark: string | null;
}

export const decidedAPI = {
  getAll: async (): Promise<ApiResponse<Decided[]>> => {
    const response = await axiosInstance.get<ApiResponse<Decided[]>>(
      "/category/Decided"
    );
    return response.data;
  },

  create: async (data: DecidedRequest): Promise<ApiResponse<Decided>> => {
    const user = useAuthStore.getState().user;
    const response = await axiosInstance.post<ApiResponse<Decided>>(
      "/category/Decided",
      {
        decided_Serial_Key: data.decided_Serial_Key,
        decided_Name: data.decided_Name,
        remark: data.remark || null,
        user_Serial_Key: user?.user_ID || "",
      }
    );
    return response.data;
  },

  update: async (
    decided_Serial_Key: string,
    data: DecidedRequest
  ): Promise<ApiResponse<Decided>> => {
    const user = useAuthStore.getState().user;
    const response = await axiosInstance.put<ApiResponse<Decided>>(
      `/category/Decided/${decided_Serial_Key}`,
      {
        decided_Serial_Key,
        decided_Name: data.decided_Name,
        remark: data.remark || null,
        user_Serial_Key: user?.user_ID || "",
      }
    );
    return response.data;
  },

  delete: async (decided_Serial_Key: string): Promise<ApiResponse> => {
    const response = await axiosInstance.delete<ApiResponse>(
      `/category/Decided/${decided_Serial_Key}`
    );
    return response.data;
  },

  exportExcel: async (data: DecidedExport[]): Promise<void> => {
    const response = await axiosInstance.post(
      "/category/Decided/export-excel",
      data,
      { responseType: "blob" }
    );
    const url = window.URL.createObjectURL(new Blob([response.data]));
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", "decided.xlsx");
    document.body.appendChild(link);
    link.click();
    link.parentNode?.removeChild(link);
  },
};
