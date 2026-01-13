import { axiosInstance } from '@/shared/axios'

export interface ContractType {
  contract_Serial_Key: string
  contract_Name: string
  modified_Date: string
  user_Serial_Key: string
}

export const getContractTypesApi = () =>
  axiosInstance.get<{ success: boolean; message: string; messageVi: string; data: ContractType[] }>('/category/Contract')

export const createContractTypeApi = (data: Omit<ContractType, 'modified_Date'>) =>
  axiosInstance.post('/category/Contract', data)

export const updateContractTypeApi = (contractTypeId: string, data: Omit<ContractType, 'modified_Date'>) =>
  axiosInstance.put(`/category/Contract/${contractTypeId}`, data)

export const deleteContractTypeApi = (contractTypeId: string) =>
  axiosInstance.delete(`/category/Contract/${contractTypeId}`)

export const exportContractTypesExcelApi = (data: Array<{ contract_Serial_Key: string; contract_Name: string }>) =>
  axiosInstance.post('/category/Contract/export-excel', { data }, { responseType: 'blob' })
