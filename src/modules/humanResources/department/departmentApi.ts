import { axiosInstance } from '@/shared/axios'

export interface Department {
  department_ID: string
  department_Name: string
  factory: string
  factory_Name: string
  branch_Name: string
  hide: boolean
  department_Quit_Job: boolean
  zones: string
  branch_ID: string | null
  is_Direct: boolean
  is_Indirect: boolean
  floor: string | null
  lean: string | null
}

export interface Branch {
  branch_ID: string
  branch_Name: string
  branch_Name_China: string
  useR_ID: string
  modified_Date: string
}

export interface PrintCardDepartment {
  department_ID: string
  department_Name: string
  carD_PHOTO: string
  factory: string
  choose_Department: boolean
}

export const getDepartmentsApi = () =>
  axiosInstance.get<{ success: boolean; message: string; messageVi: string; data: Department[] }>('http://192.168.61.94:5021/api/Department')

export const getDepartmentsZoneAApi = () =>
  axiosInstance.get<{ success: boolean; message: string; messageVi: string; data: Department[] }>('http://192.168.61.94:5021/api/Department/ZonesA')

export const createDepartmentApi = (data: Partial<Department>) =>
  axiosInstance.post<{ success: boolean; message: string; messageVi: string }>('/person/DataDepartment', data)

export const updateDepartmentApi = (id: string, data: Partial<Department>) =>
  axiosInstance.put<{ success: boolean; message: string; messageVi: string }>(`/person/DataDepartment/${id}`, data)

export const deleteDepartmentApi = (departmentId: string) =>
  axiosInstance.delete<{ success: boolean; message: string; messageVi: string }>(`/person/DataDepartment/${departmentId}`)

export const getFactoriesApi = () =>
  axiosInstance.get<{ success: boolean; message: string; messageVi: string; data: { factory: string }[] }>(
    '/Department/factory'
  )

export const getBranchesApi = () =>
  axiosInstance.get<{ success: boolean; message: string; messageVi: string; data: Branch[] }>(
    '/person/datadepartment/Branch'
  )

export const createBranchApi = (data: Partial<Branch>) =>
  axiosInstance.post<{ success: boolean; message: string; messageVi: string }>('/person/datadepartment/Branch', data)

export const updateBranchApi = (id: string, data: Partial<Branch>) =>
  axiosInstance.put<{ success: boolean; message: string; messageVi: string }>(`/person/datadepartment/Branch/${id}`, data)

export const deleteBranchApi = (id: string) =>
  axiosInstance.delete<{ success: boolean; message: string; messageVi: string }>(`/person/datadepartment/Branch/${id}`)

export const exportDepartmentExcel = async (data: Department[]): Promise<void> => {
  const response = await axiosInstance.post(
    '/person/DataDepartment/export-excel',
    { data },
    { responseType: 'blob' }
  )
  const url = window.URL.createObjectURL(new Blob([response.data]))
  const link = document.createElement('a')
  link.href = url
  const now = new Date()
  const timestamp = `${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, '0')}${String(now.getDate()).padStart(2, '0')}_${String(now.getHours()).padStart(2, '0')}${String(now.getMinutes()).padStart(2, '0')}${String(now.getSeconds()).padStart(2, '0')}`
  link.setAttribute('download', `DanhSachDonVi_${timestamp}.xlsx`)
  document.body.appendChild(link)
  link.click()
  link.parentNode?.removeChild(link)
}

export const exportBranchExcel = async (data: Branch[]): Promise<void> => {
  const response = await axiosInstance.post(
    '/person/datadepartment/Branch/export-excel',
    { data },
    { responseType: 'blob' }
  )
  const url = window.URL.createObjectURL(new Blob([response.data]))
  const link = document.createElement('a')
  link.href = url
  const now = new Date()
  const timestamp = `${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, '0')}${String(now.getDate()).padStart(2, '0')}_${String(now.getHours()).padStart(2, '0')}${String(now.getMinutes()).padStart(2, '0')}${String(now.getSeconds()).padStart(2, '0')}`
  link.setAttribute('download', `DanhSachNganh_${timestamp}.xlsx`)
  document.body.appendChild(link)
  link.click()
  link.parentNode?.removeChild(link)
}

export const getPrintCardDepartmentsApi = () =>
  axiosInstance.get<{ success: boolean; message: string; messageVi: string; data: PrintCardDepartment[] }>('/person/DataDepartment/print-card')

export const updatePrintCardDepartmentApi = (id: string, data: Partial<PrintCardDepartment>) =>
  axiosInstance.put<{ success: boolean; message: string; messageVi: string }>(`/person/DataDepartment/print-card/${id}`, data)
