import { axiosInstance } from '@/shared/axios'

export interface Qualification {
  qualification_ID: string
  qualification_Name: string
  remark: string | null
  user_serial_Key: string
  modified_Date: string
}

export const qualificationAPI = {
  getQualifications: async (): Promise<Qualification[]> => {
    const response = await axiosInstance.get('/category/Qualification')
    return response.data.data
  },

  addQualification: async (data: Omit<Qualification, 'user_serial_Key' | 'modified_Date'>) => {
    const response = await axiosInstance.post('/category/Qualification', data)
    return response.data
  },

  updateQualification: async (id: string, data: Omit<Qualification, 'user_serial_Key' | 'modified_Date'>) => {
    const response = await axiosInstance.put(`/category/Qualification/${id}`, data)
    return response.data
  },

  deleteQualification: async (id: string) => {
    const response = await axiosInstance.delete(`/category/Qualification/${id}`)
    return response.data
  },

  exportQualifications: async (data: Array<{ qualification_ID: string; qualification_Name: string; remark: string | null }>) => {
    const response = await axiosInstance.post('/category/Qualification/export-excel', { data }, { responseType: 'blob' })
    return response
  },
}
