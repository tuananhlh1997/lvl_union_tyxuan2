import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { reasonDisciplineAPI, type ReasonDiscipline, type ReasonDisciplineRequest, type ReasonDisciplineExport } from "./api";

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
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: ReasonDisciplineRequest) => reasonDisciplineAPI.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEY });
    },
  });
};

export const useUpdateReasonDiscipline = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      reason_ID,
      data,
    }: {
      reason_ID: string;
      data: ReasonDisciplineRequest;
    }) => reasonDisciplineAPI.update(reason_ID, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEY });
    },
  });
};

export const useDeleteReasonDiscipline = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (reason_ID: string) =>
      reasonDisciplineAPI.delete(reason_ID),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEY });
    },
  });
};

export const useExportReasonDisciplinesExcel = () => {
  return useMutation({
    mutationFn: (data: ReasonDisciplineExport[]) => reasonDisciplineAPI.exportExcel(data),
  });
};
