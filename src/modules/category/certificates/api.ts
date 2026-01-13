import { axiosInstance } from '@/shared/axios'

export interface Certificate {
  certificates_ID: string
  certificates_Name: string
  remark: string | null
  user_serial_Key: string
  modified_Date: string
}

export const getCertificatesApi = () =>
  axiosInstance.get<{ success: boolean; message: string; messageVi: string; data: Certificate[] }>('/category/Certificates')

export const createCertificateApi = (data: Omit<Certificate, 'modified_Date'>) =>
  axiosInstance.post('/category/Certificates', data)

export const updateCertificateApi = (certificateId: string, data: Omit<Certificate, 'modified_Date'>) =>
  axiosInstance.put(`/category/Certificates/${certificateId}`, data)

export const deleteCertificateApi = (certificateId: string) =>
  axiosInstance.delete(`/category/Certificates/${certificateId}`)

export const exportCertificatesExcelApi = (data: Array<{ certificates_ID: string; certificates_Name: string; remark: string | null }>) =>
  axiosInstance.post('/category/Certificates/export-excel', { data }, { responseType: 'blob' })
