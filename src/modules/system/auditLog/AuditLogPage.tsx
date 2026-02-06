import { useState, useMemo, useEffect } from 'react'
import { useQuery } from '@tanstack/react-query'
import { StandardDataTable, TABLE_HEADER_STYLE } from '@/shared/components'
import type { ColDef } from 'ag-grid-community'
import { Button } from '@/components/ui/button'
import { Combobox } from '@/components/ui/combobox'
import { Download, Copy, X, FileText, AlertCircle } from 'lucide-react'
import { searchAuditLogsApi, getErrorLogsApi, type AuditLog, type ErrorLog } from './api'
import { useToast } from '@/components/ui/use-toast'
import { getMenusApi } from '@/modules/system/program/api'

export default function AuditLogPage() {
  const { toast } = useToast()
  const [activeTab, setActiveTab] = useState<'audit' | 'error'>('audit')
  const [searchText, setSearchText] = useState('')
  const [actionFilter, setActionFilter] = useState('')
  const [auditSearchType, setAuditSearchType] = useState<'date' | 'menu' | 'table'>('date')
  const [dateFilter, setDateFilter] = useState(new Date().toISOString().split('T')[0])
  const [menuFilter, setMenuFilter] = useState('')
  const [tableFilter, setTableFilter] = useState('')
  const [programOptions, setProgramOptions] = useState<{ value: string; label: string }[]>([])
  const [selectedSql, setSelectedSql] = useState<string | null>(null)
  const [selectedError, setSelectedError] = useState<ErrorLog | null>(null)
  const [errorLogType, setErrorLogType] = useState('')
  const [errorMonth, setErrorMonth] = useState(new Date().getMonth() + 1)
  const [errorYear, setErrorYear] = useState(new Date().getFullYear())

  const searchTypeOptions = [
    { value: 'date', label: 'Tìm theo Ngày' },
    { value: 'menu', label: 'Tìm theo Chức năng' },
    { value: 'table', label: 'Tìm theo Tên bảng' },
  ]

  const actionOptions = [
    { value: '', label: 'Tất cả hành động' },
    { value: 'INSERT', label: 'Thêm' },
    { value: 'UPDATE', label: 'Sửa' },
    { value: 'DELETE', label: 'Xóa' },
  ]

  const errorTypeOptions = [
    { value: '', label: 'Tất cả' },
    { value: 'ERR', label: 'Error' },
    { value: 'INF', label: 'Info' },
  ]

  const monthOptions = Array.from({ length: 12 }, (_, i) => ({
    value: String(i + 1),
    label: `Tháng ${i + 1}`
  }))

  const yearOptions = Array.from({ length: 5 }, (_, i) => {
    const year = new Date().getFullYear() - i
    return { value: String(year), label: String(year) }
  })

  const { data: logs = [], isLoading, refetch } = useQuery({
    queryKey: ['auditLogs', auditSearchType, dateFilter, menuFilter, tableFilter],
    queryFn: async () => {
      const params: any = {}
      if (auditSearchType === 'date') params.date = dateFilter
      if (auditSearchType === 'menu') params.menuName = menuFilter
      if (auditSearchType === 'table') params.tableName = tableFilter
      const response = await searchAuditLogsApi(params)
      return response.data || []
    },
    enabled: false,
  })

  useEffect(() => {
    const fetchPrograms = async () => {
      try {
        const response = await getMenusApi()
        const data = Array.isArray(response.data.data) ? response.data.data : []
        const options = data
          .filter((p: any) => p.path)
          .map((p: any) => ({ value: p.menu_ID, label: p.menu_Name }))
        setProgramOptions(options)
      } catch (err) {
        console.error('Failed to fetch programs:', err)
      }
    }
    fetchPrograms()
  }, [])

  const { data: errorLogs = [], isLoading: isLoadingError, refetch: refetchError } = useQuery({
    queryKey: ['errorLogs', errorMonth, errorYear, errorLogType],
    queryFn: async () => {
      const typeLogMap: { [key: string]: string } = {
        'ERR': 'ERR',
        'INF': 'INF',
        '': ''
      }
      const mappedType = typeLogMap[errorLogType] || errorLogType
      const response = await getErrorLogsApi({
        typeLog: mappedType === 'ERR' ? 'ERROR' : (mappedType === 'INF' ? 'INFO' : ''),
        date: null,
        month: errorMonth,
        year: errorYear
      })
      const data = Array.isArray(response.data) ? response.data : (Array.isArray(response.data.data) ? response.data.data : [])
      const seen = new Set<string>()
      const deduped = data.filter((log: ErrorLog) => {
        const key = `${log.timestamp}|${log.username}|${log.action}|${log.level}`
        if (seen.has(key)) return false
        seen.add(key)
        return true
      })
      return mappedType ? deduped.filter((log: ErrorLog) => log.level === mappedType) : deduped
    },
    enabled: false,
  })

  const columns: ColDef<AuditLog>[] = [
    {
      field: 'timeStamp',
      headerName: 'Thời gian',
      width: 160,
      filter: true,
      valueFormatter: (params) => new Date(params.value).toLocaleString('vi-VN')
    },
    { field: 'user_ID', headerName: 'Mã NV', width: 100, filter: true },
    { field: 'fullName', headerName: 'Người dùng', width: 180, filter: true },
    { field: 'menu_Name', headerName: 'Chức năng', width: 150, filter: true },
    {
      field: 'action',
      headerName: 'Hành động',
      width: 120,
      filter: true,
      cellRenderer: (params: any) => {
        const action = params.value
        let bgColor = 'bg-gray-100'
        let textColor = 'text-gray-700'

        if (action === 'INSERT' || action === 'CREATE') {
          bgColor = 'bg-green-100'
          textColor = 'text-green-700'
        } else if (action === 'UPDATE') {
          bgColor = 'bg-orange-100'
          textColor = 'text-orange-700'
        } else if (action === 'DELETE') {
          bgColor = 'bg-red-100'
          textColor = 'text-red-700'
        }

        return (
          <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium ${bgColor} ${textColor}`}>
            {action}
          </span>
        )
      }
    },
    { field: 'tableName', headerName: 'Bảng', width: 180, filter: true },
    { field: 'entityType', headerName: 'Service', width: 180, filter: true },
    { field: 'ipV4', headerName: 'IP', width: 120, filter: true },
    { field: 'hostName', headerName: 'Máy', width: 120, filter: true },
    {
      field: 'user_Agent',
      headerName: 'Trình duyệt',
      width: 200,
      filter: true,
      valueFormatter: (params) => {
        if (!params.value) return '-'
        const ua = params.value
        if (ua.includes('Chrome')) return 'Chrome'
        if (ua.includes('Firefox')) return 'Firefox'
        if (ua.includes('Safari') && !ua.includes('Chrome')) return 'Safari'
        if (ua.includes('Edge')) return 'Edge'
        return 'Other'
      }
    },
    {
      field: 'query',
      headerName: 'SQL Query',
      width: 120,
      cellRenderer: (params: any) => {
        if (!params.value) return '-'
        return (
          <button
            onClick={() => setSelectedSql(params.value)}
            className="text-blue-600 hover:underline text-xs"
          >
            Xem SQL
          </button>
        )
      }
    },
  ]

  const filteredData = useMemo(() => {
    return logs.filter((log: AuditLog) => {
      const matchSearch = Object.values(log).some(val =>
        String(val).toLowerCase().includes(searchText.toLowerCase())
      )
      const matchAction = !actionFilter || log.action === actionFilter
      return matchSearch && matchAction
    })
  }, [logs, searchText, actionFilter])

  const filteredErrorLogs = useMemo(() => {
    return errorLogs.filter((log: ErrorLog) => {
      const matchSearch = Object.values(log).some(val =>
        String(val).toLowerCase().includes(searchText.toLowerCase())
      )
      return matchSearch
    })
  }, [errorLogs, searchText])

  const errorColumns: ColDef<ErrorLog>[] = [
    {
      field: 'timestamp',
      headerName: 'Thời gian',
      width: 160,
      filter: true,
      valueFormatter: (params) => {
        const date = new Date(params.value)
        const day = String(date.getDate()).padStart(2, '0')
        const month = String(date.getMonth() + 1).padStart(2, '0')
        const year = date.getFullYear()
        const hours = String(date.getHours()).padStart(2, '0')
        const minutes = String(date.getMinutes()).padStart(2, '0')
        const seconds = String(date.getSeconds()).padStart(2, '0')
        return `${day}/${month}/${year} ${hours}:${minutes}:${seconds}`
      }
    },
    {
      field: 'level',
      headerName: 'Mức độ',
      width: 100,
      filter: true,
      cellClass: 'ag-center-aligned',
      headerClass: 'ag-center-aligned',
      cellRenderer: (params: any) => {
        const level = params.value
        let bgColor = 'bg-gray-100'
        let textColor = 'text-gray-700'

        if (level === 'ERR' || level === 'ERROR') {
          bgColor = 'bg-red-100'
          textColor = 'text-red-700'
        } else if (level === 'WRN' || level === 'WARNING') {
          bgColor = 'bg-yellow-100'
          textColor = 'text-yellow-700'
        } else if (level === 'INF' || level === 'INFO') {
          bgColor = 'bg-blue-100'
          textColor = 'text-blue-700'
        }

        return (
          <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium ${bgColor} ${textColor}`}>
            {level}
          </span>
        )
      }
    },
    { field: 'username', headerName: 'Mã NV', width: 100, filter: true },
    {
      field: 'action',
      headerName: 'Hành động',
      width: 180,
      filter: true,
      cellClass: 'ag-center-aligned',
      headerClass: 'ag-center-aligned',
      cellRenderer: (params: any) => {
        const action = params.value
        let bgColor = 'bg-gray-100'
        let textColor = 'text-gray-700'

        if (action === 'LOGIN_SUCCESS' || action?.includes('SUCCESS')) {
          bgColor = 'bg-green-100'
          textColor = 'text-green-700'
        } else if (action === 'LOGIN_FAILED' || action?.includes('FAILED') || action?.includes('ERROR')) {
          bgColor = 'bg-red-100'
          textColor = 'text-red-700'
        }

        return (
          <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium ${bgColor} ${textColor}`}>
            {action}
          </span>
        )
      }
    },
    { field: 'ipAddress', headerName: 'IP', width: 120, filter: true },
    { field: 'rawMessage', headerName: 'Message', width: 590, filter: true },
    {
      field: 'exceptionTrace',
      headerName: 'Chi tiết',
      width: 120,
      cellRenderer: (params: any) => {
        if (!params.value) return '-'
        return (
          <button
            onClick={() => setSelectedError(params.data)}
            className="text-blue-600 hover:underline text-xs"
          >
            Xem chi tiết
          </button>
        )
      }
    },
  ]

  const handleExport = () => {
    const dataStr = JSON.stringify(filteredData, null, 2)
    const dataBlob = new Blob([dataStr], { type: 'application/json' })
    const url = URL.createObjectURL(dataBlob)
    const link = document.createElement('a')
    link.href = url
    link.download = `audit_logs_${new Date().toISOString().split('T')[0]}.json`
    link.click()
    URL.revokeObjectURL(url)
  }

  return (
    <>
      <style>{TABLE_HEADER_STYLE}</style>
      <div className="flex flex-col h-full bg-white">
        <div className="flex gap-4 border-b-2 border-gray-200 mb-2">
          <button
            onClick={() => setActiveTab('audit')}
            className={`pb-2 px-1 text-xs font-semibold transition-all relative ${activeTab === 'audit' ? 'text-blue-600' : 'text-gray-500 hover:text-gray-700'
              }`}
          >
            <span className="flex items-center gap-1.5">
              <FileText className="w-3.5 h-3.5" />
              Audit Log
            </span>
            {activeTab === 'audit' && (
              <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-blue-600 rounded-t" />
            )}
          </button>
          <button
            onClick={() => setActiveTab('error')}
            className={`pb-2 px-1 text-xs font-semibold transition-all relative ${activeTab === 'error' ? 'text-blue-600' : 'text-gray-500 hover:text-gray-700'
              }`}
          >
            <span className="flex items-center gap-1.5">
              <AlertCircle className="w-3.5 h-3.5" />
              Error Log
            </span>
            {activeTab === 'error' && (
              <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-blue-600 rounded-t" />
            )}
          </button>
        </div>
        <div className="flex justify-between items-center mb-1 pb-1 gap-2">
          {activeTab === 'audit' ? (
            <div className="flex gap-3 items-center relative flex-wrap">
              <div className="w-48">
                <Combobox
                  options={searchTypeOptions}
                  value={auditSearchType}
                  onValueChange={(v) => setAuditSearchType(v as 'date' | 'menu' | 'table')}
                  placeholder="Chọn loại tìm kiếm"
                  compact
                  width="w-48"
                />
              </div>
              {auditSearchType === 'date' && (
                <input
                  type="date"
                  value={dateFilter}
                  onChange={(e) => setDateFilter(e.target.value)}
                  className="px-3 py-1.5 border border-gray-300 rounded text-xs focus:outline-none focus:ring-1 focus:ring-gray-400"
                />
              )}
              {auditSearchType === 'menu' && (
                <div className="w-48">
                  <Combobox
                    options={programOptions}
                    value={menuFilter}
                    onValueChange={setMenuFilter}
                    placeholder="Chọn chương trình"
                    compact
                    width="w-48"
                  />
                </div>
              )}
              {auditSearchType === 'table' && (
                <input
                  type="text"
                  placeholder="Nhập tên bảng..."
                  value={tableFilter}
                  onChange={(e) => setTableFilter(e.target.value)}
                  className="px-3 py-1.5 border border-gray-300 rounded text-xs focus:outline-none focus:ring-1 focus:ring-gray-400 w-48"
                />
              )}
              <Button
                onClick={() => refetch()}
                size="sm"
                className="!px-2 !py-1 !h-8 !text-xs !bg-blue-600 hover:!bg-blue-700 !text-white"
                disabled={isLoading}
              >
                {isLoading ? 'Đang tìm...' : 'Tìm kiếm'}
              </Button>
              <div className="w-40">
                <Combobox
                  options={actionOptions}
                  value={actionFilter}
                  onValueChange={setActionFilter}
                  placeholder="Chọn hành động"
                  compact
                  width="w-40"
                />
              </div>
            </div>
          ) : (
            <div className="flex gap-3 items-center relative">
              <div className="w-32">
                <Combobox
                  options={errorTypeOptions}
                  value={errorLogType}
                  onValueChange={setErrorLogType}
                  placeholder="Loại"
                  compact
                  width="w-32"
                />
              </div>
              <div className="w-32">
                <Combobox
                  options={monthOptions}
                  value={String(errorMonth)}
                  onValueChange={(v) => setErrorMonth(Number(v))}
                  placeholder="Tháng"
                  compact
                  width="w-32"
                />
              </div>
              <div className="w-28">
                <Combobox
                  options={yearOptions}
                  value={String(errorYear)}
                  onValueChange={(v) => setErrorYear(Number(v))}
                  placeholder="Năm"
                  compact
                  width="w-28"
                />
              </div>
              <Button
                onClick={() => refetchError()}
                size="sm"
                className="!px-2 !py-1 !h-8 !text-xs !bg-blue-600 hover:!bg-blue-700 !text-white"
                disabled={isLoadingError}
              >
                {isLoadingError ? 'Đang tìm...' : 'Tìm kiếm'}
              </Button>
            </div>
          )}
          <div className="flex gap-1.5">
            <Button
              onClick={handleExport}
              size="sm"
              className="!px-2 !py-1 !h-8 !text-xs !bg-green-600 hover:!bg-green-700 !text-white"
              disabled={activeTab === 'audit' ? logs.length === 0 : errorLogs.length === 0}
            >
              <Download className="h-3.5 w-3.5 mr-1" />
              Xuất
            </Button>
          </div>
        </div>

        {activeTab === 'audit' ? (
          logs.length > 0 ? (
            <StandardDataTable
              rowData={filteredData}
              columnDefs={columns}
              paginationPageSize={50}
            />
          ) : (
            <div className="flex items-center justify-center h-full text-gray-500">
              <p>Vui lòng nhấn "Tìm kiếm" để xem dữ liệu</p>
            </div>
          )
        ) : (
          errorLogs.length > 0 ? (
            filteredErrorLogs.length > 0 ? (
              <StandardDataTable
                rowData={filteredErrorLogs}
                columnDefs={errorColumns}
                paginationPageSize={50}
              />
            ) : (
              <div className="flex items-center justify-center h-full text-gray-500">
                <p>Không tìm thấy dữ liệu phù hợp với bộ lọc</p>
              </div>
            )
          ) : (
            <div className="flex items-center justify-center h-full text-gray-500">
              <p>Vui lòng nhấn "Tìm kiếm" để xem dữ liệu</p>
            </div>
          )
        )}
      </div>

      {selectedError && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50" onClick={() => setSelectedError(null)}>
          <div className="bg-white rounded-lg shadow-xl w-[90%] max-w-4xl max-h-[80vh] flex flex-col" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between p-3 border-b">
              <h3 className="text-sm font-semibold">Chi tiết lỗi</h3>
              <button onClick={() => setSelectedError(null)} className="p-1 hover:bg-gray-100 rounded">
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="flex-1 overflow-auto p-3 space-y-3">
              <div>
                <div className="text-xs font-semibold mb-1">Thời gian:</div>
                <div className="text-xs">{new Date(selectedError.timestamp).toLocaleString('vi-VN')}</div>
              </div>
              <div>
                <div className="text-xs font-semibold mb-1">Mức độ:</div>
                <div className="text-xs">{selectedError.level}</div>
              </div>
              <div>
                <div className="text-xs font-semibold mb-1">Người dùng:</div>
                <div className="text-xs">{selectedError.username}</div>
              </div>
              <div>
                <div className="text-xs font-semibold mb-1">Hành động:</div>
                <div className="text-xs">{selectedError.action}</div>
              </div>
              <div>
                <div className="text-xs font-semibold mb-1">IP:</div>
                <div className="text-xs">{selectedError.ipAddress}</div>
              </div>
              <div>
                <div className="text-xs font-semibold mb-1">Message:</div>
                <div className="text-xs bg-gray-50 p-2 rounded">{selectedError.rawMessage}</div>
              </div>
              <div>
                <div className="text-xs font-semibold mb-1">Exception Trace:</div>
                <pre className="bg-gray-900 text-gray-100 p-3 rounded text-xs font-mono whitespace-pre-wrap break-words">
                  {selectedError.exceptionTrace}
                </pre>
              </div>
            </div>
            <div className="p-3 border-t flex justify-end">
              <Button
                onClick={() => {
                  const textarea = document.createElement('textarea')
                  textarea.value = selectedError.exceptionTrace
                  textarea.style.position = 'fixed'
                  textarea.style.opacity = '0'
                  document.body.appendChild(textarea)
                  textarea.select()
                  try {
                    document.execCommand('copy')
                    toast({ title: 'Đã copy!', variant: 'success' })
                  } catch (err) {
                    toast({ title: 'Không thể copy', variant: 'destructive' })
                  }
                  document.body.removeChild(textarea)
                }}
                size="sm"
                className="!px-3 !py-1.5 !h-8 !text-xs"
              >
                <Copy className="h-3 w-3 mr-1" />
                Copy
              </Button>
            </div>
          </div>
        </div>
      )}

      {selectedSql && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50" onClick={() => setSelectedSql(null)}>
          <div className="bg-white rounded-lg shadow-xl w-[90%] max-w-2xl max-h-[80vh] flex flex-col" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between p-3 border-b">
              <h3 className="text-sm font-semibold">SQL Query</h3>
              <button onClick={() => setSelectedSql(null)} className="p-1 hover:bg-gray-100 rounded">
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="flex-1 overflow-auto p-3">
              <pre className="bg-gray-900 text-gray-100 p-3 rounded text-xs font-mono whitespace-pre-wrap break-words">
                {selectedSql}
              </pre>
            </div>
            <div className="p-3 border-t flex justify-end">
              <Button
                onClick={() => {
                  const textarea = document.createElement('textarea')
                  textarea.value = selectedSql
                  textarea.style.position = 'fixed'
                  textarea.style.opacity = '0'
                  document.body.appendChild(textarea)
                  textarea.select()
                  try {
                    document.execCommand('copy')
                    toast({ title: 'Đã copy!', variant: 'success' })
                  } catch (err) {
                    toast({ title: 'Không thể copy', variant: 'destructive' })
                  }
                  document.body.removeChild(textarea)
                }}
                size="sm"
                className="!px-3 !py-1.5 !h-8 !text-xs"
              >
                <Copy className="h-3 w-3 mr-1" />
                Copy
              </Button>
            </div>
          </div>
        </div>
      )}
    </>
  )
}
