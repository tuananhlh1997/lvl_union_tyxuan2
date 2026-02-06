// Service để quản lý audit logs trong localStorage

export interface AuditLog {
  id: string
  user_id: string
  user_name: string
  action: 'CREATE' | 'UPDATE' | 'DELETE'
  module: string
  url: string
  method: string
  requestData?: any
  responseData?: any
  timestamp: string
}

const STORAGE_KEY = 'audit_logs'
const MAX_LOGS = 1000 // Giới hạn số log để tránh đầy localStorage

export const auditLogService = {
  // Thêm log mới
  addLog: (log: Omit<AuditLog, 'id' | 'timestamp'>) => {
    const logs = auditLogService.getLogs()
    const newLog: AuditLog = {
      ...log,
      id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
      timestamp: new Date().toISOString(),
    }

    // Thêm log mới vào đầu mảng
    logs.unshift(newLog)

    // Giới hạn số lượng log
    if (logs.length > MAX_LOGS) {
      logs.splice(MAX_LOGS)
    }

    localStorage.setItem(STORAGE_KEY, JSON.stringify(logs))
  },

  // Lấy tất cả logs
  getLogs: (): AuditLog[] => {
    try {
      const data = localStorage.getItem(STORAGE_KEY)
      return data ? JSON.parse(data) : []
    } catch {
      return []
    }
  },

  // Xóa tất cả logs
  clearLogs: () => {
    localStorage.removeItem(STORAGE_KEY)
  },

  // Lọc logs theo điều kiện
  filterLogs: (filters: {
    user?: string
    action?: string
    module?: string
    startDate?: string
    endDate?: string
  }): AuditLog[] => {
    let logs = auditLogService.getLogs()

    if (filters.user) {
      logs = logs.filter(log =>
        log.user_name.toLowerCase().includes(filters.user!.toLowerCase())
      )
    }

    if (filters.action) {
      logs = logs.filter(log => log.action === filters.action)
    }

    if (filters.module) {
      logs = logs.filter(log =>
        log.module.toLowerCase().includes(filters.module!.toLowerCase())
      )
    }

    if (filters.startDate) {
      logs = logs.filter(log => log.timestamp >= filters.startDate!)
    }

    if (filters.endDate) {
      logs = logs.filter(log => log.timestamp <= filters.endDate!)
    }

    return logs
  },

  // Export logs ra JSON
  exportLogs: () => {
    const logs = auditLogService.getLogs()
    const dataStr = JSON.stringify(logs, null, 2)
    const dataBlob = new Blob([dataStr], { type: 'application/json' })
    const url = URL.createObjectURL(dataBlob)
    const link = document.createElement('a')
    link.href = url
    link.download = `audit_logs_${new Date().toISOString().split('T')[0]}.json`
    link.click()
    URL.revokeObjectURL(url)
  },
}
