import { useState, useEffect } from 'react'
import { X, ChevronDown, ChevronRight } from 'lucide-react'
import { axiosInstance } from '@/shared/axios'

interface ApiLog {
  id: string
  timestamp: string
  method: string
  url: string
  status?: number
  requestData?: any
  responseData?: any
  error?: any
}

export default function DebugPanel({ onClose }: { onClose: () => void }) {
  const [logs, setLogs] = useState<ApiLog[]>([])
  const [expandedLog, setExpandedLog] = useState<string | null>(null)
  const [isLogging, setIsLogging] = useState(false)

  useEffect(() => {
    if (!isLogging) return

    const requestInterceptor = axiosInstance.interceptors.request.use(
      (config) => {
        const logId = Date.now().toString()
        const log: ApiLog = {
          id: logId,
          timestamp: new Date().toLocaleTimeString('vi-VN'),
          method: config.method?.toUpperCase() || 'GET',
          url: config.url || '',
          requestData: config.data,
        }
        setLogs((prev) => [log, ...prev].slice(0, 50))
        config.headers['X-Log-Id'] = logId
        return config
      }
    )

    const responseInterceptor = axiosInstance.interceptors.response.use(
      (response) => {
        const logId = response.config.headers['X-Log-Id'] as string
        setLogs((prev) =>
          prev.map((log) =>
            log.id === logId
              ? { ...log, status: response.status, responseData: response.data }
              : log
          )
        )
        return response
      },
      (error) => {
        const logId = error.config?.headers['X-Log-Id'] as string
        setLogs((prev) =>
          prev.map((log) =>
            log.id === logId
              ? { ...log, status: error.response?.status, responseData: error.response?.data, error: error.message }
              : log
          )
        )
        return Promise.reject(error)
      }
    )

    return () => {
      axiosInstance.interceptors.request.eject(requestInterceptor)
      axiosInstance.interceptors.response.eject(responseInterceptor)
    }
  }, [isLogging])

  return (
    <div className="fixed bottom-24 right-6 w-[600px] h-[500px] bg-white rounded-lg shadow-2xl flex flex-col z-50 border border-gray-200">
      <div className="flex items-center justify-between p-3 border-b bg-teal-600 text-white rounded-t-lg">
        <div className="flex items-center gap-2">
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4" />
          </svg>
          <h3 className="font-semibold text-sm">API Debug</h3>
          <span className="text-xs bg-teal-700 px-2 py-0.5 rounded">{logs.length}</span>
        </div>
        <div className="flex items-center gap-2">
          <button 
            onClick={() => setIsLogging(!isLogging)} 
            className={`px-2 py-1 rounded text-xs font-medium ${isLogging ? 'bg-green-500 hover:bg-green-600' : 'bg-teal-700 hover:bg-teal-800'}`}
          >
            {isLogging ? 'Recording...' : 'Start'}
          </button>
          <button onClick={() => setLogs([])} className="hover:bg-teal-700 px-2 py-1 rounded text-xs">Clear</button>
          <button onClick={onClose} className="hover:bg-teal-700 p-1 rounded"><X size={18} /></button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-2 space-y-1">
        {!isLogging ? (
          <div className="flex flex-col items-center justify-center h-full text-gray-400 text-sm gap-2">
            <svg className="w-12 h-12" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
            </svg>
            <p>Click "Start" to begin recording API calls</p>
          </div>
        ) : logs.length === 0 ? (
          <div className="flex items-center justify-center h-full text-gray-400 text-sm">Waiting for API calls...</div>
        ) : (
          logs.map((log) => (
            <div key={log.id} className="border rounded-lg overflow-hidden">
              <button
                onClick={() => setExpandedLog(expandedLog === log.id ? null : log.id)}
                className="w-full flex items-center gap-2 p-2 hover:bg-gray-50 text-left"
              >
                {expandedLog === log.id ? <ChevronDown size={16} /> : <ChevronRight size={16} />}
                <span className="text-xs text-gray-500">{log.timestamp}</span>
                <span className={`text-xs font-bold px-2 py-0.5 rounded ${log.method === 'GET' ? 'bg-blue-100 text-blue-800' : log.method === 'POST' ? 'bg-green-100 text-green-800' : log.method === 'PUT' ? 'bg-yellow-100 text-yellow-800' : 'bg-red-100 text-red-800'}`}>
                  {log.method}
                </span>
                <span className="text-xs flex-1 truncate">{log.url}</span>
                {log.status && (
                  <span className={`text-xs font-bold px-2 py-0.5 rounded ${log.status >= 200 && log.status < 300 ? 'bg-green-100 text-green-800' : log.status >= 400 ? 'bg-red-100 text-red-800' : 'bg-gray-100 text-gray-800'}`}>
                    {log.status}
                  </span>
                )}
              </button>

              {expandedLog === log.id && (
                <div className="border-t bg-gray-50 p-3 space-y-2">
                  {log.requestData && (
                    <div>
                      <p className="text-xs font-bold text-gray-700 mb-1">Request:</p>
                      <pre className="text-xs bg-white p-2 rounded border overflow-x-auto">{JSON.stringify(log.requestData, null, 2)}</pre>
                    </div>
                  )}
                  {log.responseData && (
                    <div>
                      <p className="text-xs font-bold text-gray-700 mb-1">Response:</p>
                      <pre className="text-xs bg-white p-2 rounded border overflow-x-auto max-h-40 overflow-y-auto">{JSON.stringify(log.responseData, null, 2)}</pre>
                    </div>
                  )}
                  {log.error && (
                    <div>
                      <p className="text-xs font-bold text-red-700 mb-1">Error:</p>
                      <pre className="text-xs bg-red-50 p-2 rounded border border-red-200">{log.error}</pre>
                    </div>
                  )}
                </div>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  )
}
