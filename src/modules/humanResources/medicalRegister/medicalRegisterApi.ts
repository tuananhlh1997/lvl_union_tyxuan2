import { axiosInstance } from '@/shared/axios'

export interface MedicalRegister {
  person_ID: string
  person_Name: string
  department_Current: string
  date_Come_In: string
  staying_Address: string
  medical_Place_ID: string
  medical_Place_Name: string
}

export interface MedicalPlace {
  medical_Place_ID: string
  medical_Place_Name: string
}

export interface MedicalRegisterRequest {
  department_Current?: string
  date_Come_In?: string | null
}

export interface CreateMedicalRegisterRequest {
  medical_Place_ID: string
  user_Serial_key: string
  person_Serial_Key: string
}

export interface UpdateMedicalRegisterRequest {
  medical_Place_ID: string
  user_Serial_key: string
}

export interface CreateMedicalPlaceRequest {
  medical_Place_ID: string
  medical_Place_Name: string
}

export interface UpdateMedicalPlaceRequest {
  medical_Place_Name: string
}

export const getMedicalRegistersApi = (params: MedicalRegisterRequest) =>
  axiosInstance.post<{ success: boolean; message: string; messageVi: string; data: MedicalRegister[] }>(
    '/Person/MedicalRegister',
    params
  )

export const getMedicalPlacesApi = () =>
  axiosInstance.get<{ success: boolean; message: string; messageVi: string; data: MedicalPlace[] }>(
    '/Person/MedicalRegister/medical'
  )

export const createMedicalRegisterApi = (data: CreateMedicalRegisterRequest) =>
  axiosInstance.post<{ success: boolean; message: string; messageVi: string }>(
    '/Person/MedicalRegister/kcb',
    data
  )

export const updateMedicalRegisterApi = (personId: string, data: UpdateMedicalRegisterRequest) =>
  axiosInstance.put<{ success: boolean; message: string; messageVi: string }>(
    `/Person/MedicalRegister/kcb/${personId}`,
    data
  )

export const deleteMedicalRegisterApi = (personId: string) =>
  axiosInstance.delete<{ success: boolean; message: string; messageVi: string }>(
    `/Person/MedicalRegister/kcb/${personId}`
  )

export const createMedicalPlaceApi = (data: CreateMedicalPlaceRequest) =>
  axiosInstance.post<{ success: boolean; message: string; messageVi: string }>(
    '/Person/MedicalRegister/medical',
    data
  )

export const updateMedicalPlaceApi = (medicalPlaceId: string, medicalPlaceName: string) =>
  axiosInstance.put<{ success: boolean; message: string; messageVi: string }>(
    `/Person/MedicalRegister/medical/${encodeURIComponent(medicalPlaceId)}`,
    JSON.stringify(medicalPlaceName),
    { headers: { 'Content-Type': 'application/json' } }
  )

export const deleteMedicalPlaceApi = (medicalPlaceId: string) =>
  axiosInstance.delete<{ success: boolean; message: string; messageVi: string }>(
    `/Person/MedicalRegister/medical/${encodeURIComponent(medicalPlaceId)}`
  )

export const exportMedicalRegisterExcelApi = (data: MedicalRegister[]): Promise<void> => {
  return axiosInstance.post(
    '/Person/MedicalRegister/export-excel',
    { data },
    { responseType: 'blob' }
  ).then((response) => {
    const blob = new Blob([response.data], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    const now = new Date()
    const timestamp = `${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, '0')}${String(now.getDate()).padStart(2, '0')}_${String(now.getHours()).padStart(2, '0')}${String(now.getMinutes()).padStart(2, '0')}${String(now.getSeconds()).padStart(2, '0')}`
    link.setAttribute('download', `DangKyKCB_${timestamp}.xlsx`)
    link.style.display = 'none'
    document.body.appendChild(link)
    link.click()
    setTimeout(() => {
      document.body.removeChild(link)
      URL.revokeObjectURL(url)
    }, 100)
  })
}
