import { axiosInstance } from "@/shared/axios";
import type { ApiResponse } from "@/modules/auth/auth-type";

export interface TypeDiscipline {
  discipline_ID: string;
  discipline_Name: string;
  remark: string;
  order_: number;
  user_ID: string;
  modified_Date: string;
}

export const typeDisciplineAPI = {
  getAll: async (): Promise<ApiResponse<TypeDiscipline[]>> => {
    const response = await axiosInstance.get<ApiResponse<TypeDiscipline[]>>(
      "/person/discipline/TypeDiscipline/exclude-specific"
    );
    return response.data;
  },
};
