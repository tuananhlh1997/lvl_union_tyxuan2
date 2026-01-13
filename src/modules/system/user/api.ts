import { axiosInstance } from '@/shared/axios'

export interface User {
  user_ID: string
  fullName: string
  is_Admin: boolean
  start_Date: string
  leave_Date: string
  login_Date: string | null
  is_Lock: boolean
  roles: string
}

export const getUsersApi = () => axiosInstance.get('/Auth/users')

export interface RegisterUserData {
  user_ID: string
  fullName: string
  password: string
  is_Admin: boolean
  create_User: string
  roles: string
}

export const registerUserApi = (data: RegisterUserData) =>
  axiosInstance.post('/Auth/register', data)

export interface Role {
  role_ID: string
  role_Name: string
  description: string
}

export const getRolesApi = () => axiosInstance.get<{ success: boolean; message: string; messageVi: string; data: Role[] }>('/WebRole')

export interface UpdateUserData {
  fullName: string
  is_Admin: boolean
  create_User: string
  roles: string
}

export const updateUserApi = (user_ID: string, data: UpdateUserData) =>
  axiosInstance.put(`/Auth/user/${user_ID}`, data)

export const deleteUserApi = (user_ID: string) =>
  axiosInstance.delete(`/Auth/user/${user_ID}`)

export const toggleLockUserApi = (user_ID: string, is_Lock: boolean) =>
  axiosInstance.post('/Auth/toggle-lock', { user_ID, is_Lock })
