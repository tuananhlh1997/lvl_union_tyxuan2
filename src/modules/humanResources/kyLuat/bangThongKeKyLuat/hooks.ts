import { useMutation, useQuery } from "@tanstack/react-query";
import { personDisciplineAPI, type PersonDisciplineSearchRequest, type PersonDiscipline, type PersonDisciplineCreateRequest, type DetailedStatisticsRequest } from "./api";

export const useSearchPersonDiscipline = () => {
  return useMutation({
    mutationFn: (data: PersonDisciplineSearchRequest) => personDisciplineAPI.search(data),
  });
};

export const useCreatePersonDiscipline = () => {
  return useMutation({
    mutationFn: (data: PersonDisciplineCreateRequest) => personDisciplineAPI.create(data),
  });
};

export const useUpdatePersonDiscipline = () => {
  return useMutation({
    mutationFn: ({ personSerialKey, disciplineStartDate, data }: { personSerialKey: string; disciplineStartDate: string; data: any }) => 
      personDisciplineAPI.update(personSerialKey, disciplineStartDate, data),
  });
};

export const useDeletePersonDiscipline = () => {
  return useMutation({
    mutationFn: ({ personSerialKey, disciplineStartDate }: { personSerialKey: string; disciplineStartDate: string }) => 
      personDisciplineAPI.delete(personSerialKey, disciplineStartDate),
  });
};

export const useExportPersonDisciplineExcel = () => {
  return useMutation({
    mutationFn: (data: PersonDiscipline[]) => personDisciplineAPI.exportExcel(data),
  });
};

export const useTypeDisciplines = () => {
  return useQuery({
    queryKey: ["typeDisciplines"],
    queryFn: async () => {
      const { typeDisciplineAPI } = await import("./typeDisciplineApi");
      const response = await typeDisciplineAPI.getAll();
      return response.data;
    },
  });
};

export const useReasonDisciplines = () => {
  return useQuery({
    queryKey: ["reasonDisciplines"],
    queryFn: async () => {
      const { reasonDisciplineAPI } = await import("../nguyenNhanKyLuat/api");
      const response = await reasonDisciplineAPI.getAll();
      return response.data;
    },
  });
};

export const useDetailedStatistics = () => {
  return useMutation({
    mutationFn: (data: DetailedStatisticsRequest) => personDisciplineAPI.getDetailedStatistics(data),
  });
};

export const useTypeStatistics = () => {
  return useMutation({
    mutationFn: (data: DetailedStatisticsRequest) => personDisciplineAPI.getTypeStatistics(data),
  });
};

export const useFactoryStatistics = () => {
  return useMutation({
    mutationFn: (data: DetailedStatisticsRequest) => personDisciplineAPI.getFactoryStatistics(data),
  });
};

export const useExportStatisticsExcel = () => {
  return useMutation({
    mutationFn: (data: { detailedData: any[]; typeData: any[]; factoryData: any[]; month: number; year: number }) => 
      personDisciplineAPI.exportStatisticsExcel(data),
  });
};
