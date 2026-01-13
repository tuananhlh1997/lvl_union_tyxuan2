import { useMutation, useQuery } from '@tanstack/react-query'
import { getMedicalRegistersApi, getMedicalPlacesApi, createMedicalRegisterApi, updateMedicalRegisterApi, deleteMedicalRegisterApi, exportMedicalRegisterExcelApi, createMedicalPlaceApi, updateMedicalPlaceApi, deleteMedicalPlaceApi, type MedicalRegister } from './medicalRegisterApi'

export const useMedicalRegisters = () =>
  useMutation({
    mutationFn: getMedicalRegistersApi,
  })

export const useMedicalPlaces = () =>
  useQuery({
    queryKey: ['medicalPlaces'],
    queryFn: async () => {
      const res = await getMedicalPlacesApi()
      return res.data.data
    },
  })

export const useCreateMedicalRegister = () =>
  useMutation({
    mutationFn: createMedicalRegisterApi,
  })

export const useUpdateMedicalRegister = () =>
  useMutation({
    mutationFn: ({ personId, data }: { personId: string; data: any }) => 
      updateMedicalRegisterApi(personId, data),
  })

export const useDeleteMedicalRegister = () =>
  useMutation({
    mutationFn: deleteMedicalRegisterApi,
  })

export const useExportMedicalRegisterExcel = () =>
  useMutation({
    mutationFn: (data: MedicalRegister[]) => exportMedicalRegisterExcelApi(data),
  })

export const useCreateMedicalPlace = () =>
  useMutation({
    mutationFn: createMedicalPlaceApi,
  })

export const useUpdateMedicalPlace = () =>
  useMutation({
    mutationFn: ({ medicalPlaceId, medicalPlaceName }: { medicalPlaceId: string; medicalPlaceName: string }) => 
      updateMedicalPlaceApi(medicalPlaceId, medicalPlaceName),
  })

export const useDeleteMedicalPlace = () =>
  useMutation({
    mutationFn: deleteMedicalPlaceApi,
  })
