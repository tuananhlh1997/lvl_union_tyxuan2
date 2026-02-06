import { useMutation, useQuery } from "@tanstack/react-query";
import { reasonDisciplineAPI, type ReasonDisciplineRequest } from "./api";

const QUERY_KEY = ["reasonDisciplines"];

export const useReasonDisciplines = () => {
  return useQuery({
    queryKey: QUERY_KEY,
    queryFn: async () => {
      const response = await reasonDisciplineAPI.getAll();
      return response.data;
    },
  });
};

export const useCreateReasonDiscipline = () => {
  return useMutation({
    mutationFn: (data: ReasonDisciplineRequest) => reasonDisciplineAPI.create(data),
  });
};

export const useUpdateReasonDiscipline = () => {
  return useMutation({
    mutationFn: ({
      reason_ID,
      data,
    }: {
      reason_ID: string;
      data: ReasonDisciplineRequest;
    }) => reasonDisciplineAPI.update(reason_ID, data),
  });
};

export const useDeleteReasonDiscipline = () => {
  return useMutation({
    mutationFn: (reason_ID: string) =>
      reasonDisciplineAPI.delete(reason_ID),
  });
};
