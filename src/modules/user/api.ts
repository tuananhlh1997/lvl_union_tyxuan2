import { http } from '@/shared/lib/http'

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

export const getUsersApi = () => http.get('/Auth/users')

export interface RegisterUserData {
  user_ID: string
  fullName: string
  password: string
  is_Admin: boolean
  create_User: string
  roles: string
}

export const registerUserApi = (data: RegisterUserData) =>
  http.post('/Auth/register', data)

export interface Role {
  role_ID: string
  role_Name: string
  description: string
}

export const getRolesApi = () => http.get<{ success: boolean; message: string; messageVi: string; data: Role[] }>('/WebRole')

export interface UpdateUserData {
  fullName: string
  is_Admin: boolean
  create_User: string
  roles: string
}

export const updateUserApi = (user_ID: string, data: UpdateUserData) =>
  http.put(`/Auth/user/${user_ID}`, data)

export const deleteUserApi = (user_ID: string) =>
  http.delete(`/Auth/user/${user_ID}`)

export const toggleLockUserApi = (user_ID: string, is_Lock: boolean) =>
  http.post('/Auth/toggle-lock', { user_ID, is_Lock })
