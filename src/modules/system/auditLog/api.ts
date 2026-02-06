import { axiosInstance } from '@/shared/axios'

export interface AuditLog {
  id: number
  menu_Name: string
  timeStamp: string
  user_ID: string
  fullName: string
  tableName: string
  query: string
  action: string
  entityType: string
  user_Agent: string
  ipV4: string
  hostName: string
}

export interface ErrorLog {
  timestamp: string
  level: string
  username: string
  action: string
  ipAddress: string
  rawMessage: string
  exceptionTrace: string
}

export interface AuditLogSearchRequest {
  date: string
  menuName: string
  tableName: string
}

export interface ErrorLogSearchRequest {
  typeLog: string
  date: string | null
  month: number
  year: number
}

export const searchAuditLogsApi = (params: AuditLogSearchRequest) =>
  axiosInstance.post<AuditLog[]>(
    '/Log',
    params
  )

export const getErrorLogsApi = (params: ErrorLogSearchRequest) =>
  axiosInstance.post<{ success: boolean; message: string; data: ErrorLog[] }>(
    '/Log/getLogTxt',
    params
  )
