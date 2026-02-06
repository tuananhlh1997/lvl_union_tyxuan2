import { axiosInstance } from "@/shared/axios";
import type { ApiResponse, LoginRequest, LoginResponse } from "./auth-type";

export const authAPI = {

  login: async (credentials: LoginRequest): Promise<LoginResponse> => {
    const response = await axiosInstance.post<ApiResponse>(
      "/auth-server/loginHttps",
      credentials
    );
    return response.data;
  },

  logout: async (): Promise<ApiResponse> => {
    const response = await axiosInstance.post<ApiResponse>(
      "/auth-server/logout"
    );
    return response.data;
  },

  refresh: async (): Promise<LoginResponse> => {
    const response = await axiosInstance.post<LoginResponse>(
      "/auth-server/refreshHttps"
    );
    return response.data;
  },

  getIpAddress: async (): Promise<ApiResponse<string>> => {
    const BACKEND_URL = import.meta.env.VITE_BACKEND_URL;
    const response = await fetch(`${BACKEND_URL}/api/Common/getIpAddress`, {
      method: 'GET',
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json',
      },
    });
    return response.json();
  },
};