import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { decidedAPI, type Decided, type DecidedRequest, type DecidedExport } from "./api";

const QUERY_KEY = ["decideds"];

export const useDecideds = () => {
  return useQuery({
    queryKey: QUERY_KEY,
    queryFn: async () => {
      const response = await decidedAPI.getAll();
      return response.data;
    },
  });
};

export const useCreateDecided = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: DecidedRequest) => decidedAPI.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEY });
    },
  });
};

export const useUpdateDecided = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      decided_Serial_Key,
      data,
    }: {
      decided_Serial_Key: string;
      data: DecidedRequest;
    }) => decidedAPI.update(decided_Serial_Key, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEY });
    },
  });
};

export const useDeleteDecided = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (decided_Serial_Key: string) =>
      decidedAPI.delete(decided_Serial_Key),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEY });
    },
    onError: (error) => {
      throw error;
    },
  });
};

export const useExportDecidedsExcel = () => {
  return useMutation({
    mutationFn: (data: DecidedExport[]) => decidedAPI.exportExcel(data),
  });
};
