import { axiosInstance } from '@/shared/axios'

export interface User {
  userId: string
  fullName: string
  isAdmin: boolean
  startDate: string
  leaveDate: string
  loginDate: string | null
  isLock: boolean
  roles: string
}

export const getUsersApi = () => axiosInstance.get<{ success: boolean; message: string; messageVi: string; data: User[] }>('/Auth/users')

export interface RegisterRequest {
  userId: string
  fullName: string
  password: string
  isAdmin: boolean
  createUser: string
  roles: string
}

export const registerUserApi = (data: RegisterRequest) =>
  axiosInstance.post('/Auth/register', data)

export interface Role {
  roleId: string
  roleName: string
  description: string
}

export const getRolesApi = () => axiosInstance.get<{ success: boolean; message: string; messageVi: string; data: Role[] }>('/WebRole')

export interface UpdateUserRequest {
  fullName: string
  isAdmin: boolean
  createUser: string
  roles: string
}

export const updateUserApi = (userId: string, data: UpdateUserRequest) =>
  axiosInstance.put(`/Auth/user/${userId}`, data)

export const deleteUserApi = (userId: string) =>
  axiosInstance.delete(`/Auth/user/${userId}`)

export interface ToggleLockRequest {
  userId: string
  isLock: boolean
}

export const toggleLockUserApi = (data: ToggleLockRequest) =>
  axiosInstance.post('/Auth/toggle-lock', data)
