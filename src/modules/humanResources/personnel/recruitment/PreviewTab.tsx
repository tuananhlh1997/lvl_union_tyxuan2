import { useState, useEffect, useRef } from 'react'
import { Button } from '@/components/ui/button'
import { Download, Trash2, ArrowRight, RefreshCw, Loader2 } from 'lucide-react'
import { StandardDataTable } from '@/shared/components/StandardDataTable'
import type { ColDef } from 'ag-grid-community'
import { supabase, type RecruitmentPreview } from './supabase'
import { useToast } from '@/components/ui/use-toast'

interface PreviewTabProps {
  onTransferToMain: (data: RecruitmentPreview[]) => void
  isActive?: boolean
}

export default function PreviewTab({ onTransferToMain, isActive }: PreviewTabProps) {
  const { toast } = useToast()
  const [data, setData] = useState<RecruitmentPreview[]>(() => {
    const cached = sessionStorage.getItem('previewTab_data')
    return cached ? JSON.parse(cached) : []
  })
  const [loading, setLoading] = useState(false)
  const [selectedRows, setSelectedRows] = useState<RecruitmentPreview[]>([])
  const [selectedCount, setSelectedCount] = useState(0)
  const [hasLoaded, setHasLoaded] = useState(() => {
    return sessionStorage.getItem('previewTab_hasLoaded') === 'true'
  })
  const gridRef = useRef<any>(null)

  const loadData = async () => {
    setLoading(true)
    try {
      const { data: result, error } = await supabase
        .from('data_recruitment_preview')
        .select('*')
        .eq('is_deleted', false)
        .order('created_at', { ascending: false })

      if (error) throw error
      setData(result || [])
      setHasLoaded(true)
      sessionStorage.setItem('previewTab_hasLoaded', 'true')
      sessionStorage.setItem('previewTab_data', JSON.stringify(result || []))
    } catch (error) {
      toast({
        title: 'Lỗi',
        description: 'Không thể tải dữ liệu hàng chờ',
        variant: 'destructive'
      })
    } finally {
      setLoading(false)
    }
  }

  // Tự động load dữ liệu khi component mount
  useEffect(() => {
    if (!hasLoaded) {
      loadData()
    }
  }, [])



  const handleDelete = async () => {
    if (selectedRows.length === 0) return

    try {
      const ids = selectedRows.map(row => row.id)
      const { error } = await supabase
        .from('data_recruitment_preview')
        .delete()
        .in('id', ids)

      if (error) throw error

      toast({
        title: 'Thành công',
        description: `Đã xóa ${selectedRows.length} bản ghi`,
        variant: 'success'
      })
      loadData()
      setSelectedRows([])
    } catch (error) {
      toast({
        title: 'Lỗi',
        description: 'Không thể xóa dữ liệu',
        variant: 'destructive'
      })
    }
  }

  const handleTransfer = (row: RecruitmentPreview) => {
    onTransferToMain([row])
  }

  const columns: ColDef[] = [
    {
      headerName: 'Thao tác',
      width: 100,
      pinned: 'left',
      cellClass: 'ag-center-aligned',
      headerClass: 'ag-center-aligned',
      cellRenderer: (params: any) => (
        <button
          onClick={() => handleTransfer(params.data)}
          className="px-2 py-1 rounded text-xs bg-blue-500 hover:bg-blue-600 text-white"
          title="Chuyển vào tuyển dụng"
        >
          <ArrowRight className="h-3.5 w-3.5" />
        </button>
      )
    },
    {
      field: 'person_name',
      headerName: 'Họ tên',
      width: 180,
      pinned: 'left'
    },
    {
      field: 'cccd',
      headerName: 'CCCD',
      width: 130
    },
    {
      field: 'cmnd',
      headerName: 'CMND',
      width: 130
    },
    {
      field: 'birthday',
      headerName: 'Ngày sinh',
      width: 110,
      valueFormatter: (params) => {
        if (!params.value) return ''
        const date = new Date(params.value)
        const day = String(date.getDate()).padStart(2, '0')
        const month = String(date.getMonth() + 1).padStart(2, '0')
        const year = date.getFullYear()
        return `${day}/${month}/${year}`
      }
    },
    {
      field: 'gender',
      headerName: 'Giới tính',
      width: 90
    },
    {
      field: 'date_range',
      headerName: 'Ngày cấp',
      width: 110,
      valueFormatter: (params) => {
        if (!params.value) return ''
        const date = new Date(params.value)
        const day = String(date.getDate()).padStart(2, '0')
        const month = String(date.getMonth() + 1).padStart(2, '0')
        const year = date.getFullYear()
        return `${day}/${month}/${year}`
      }
    },
    {
      field: 'home_address',
      headerName: 'Địa chỉ',
      width: 250
    },
    {
      field: 'address_live',
      headerName: 'Nơi ở hiện tại',
      width: 250
    },
    {
      field: 'number_house',
      headerName: 'Số nhà',
      width: 150
    },
    {
      field: 'recruitment_status',
      headerName: 'Trạng thái',
      width: 120,
      cellRenderer: (params: any) => {
        const status = params.value || 'pending'
        const colors: any = {
          pending: 'bg-yellow-100 text-yellow-800',
          hired: 'bg-green-100 text-green-800',
          rejected: 'bg-red-100 text-red-800'
        }
        const labels: any = {
          pending: 'Chờ',
          hired: 'Đã tuyển',
          rejected: 'Từ chối'
        }
        return (
          <span className={`px-2 py-0.5 rounded text-xs font-medium ${colors[status]}`}>
            {labels[status]}
          </span>
        )
      }
    },
    {
      field: 'auto_delete_date',
      headerName: 'Ngày xóa tự động',
      width: 140,
      valueFormatter: (params) => {
        if (!params.value) return ''
        const date = new Date(params.value)
        const day = String(date.getDate()).padStart(2, '0')
        const month = String(date.getMonth() + 1).padStart(2, '0')
        const year = date.getFullYear()
        return `${day}/${month}/${year}`
      }
    },
    {
      field: 'created_at',
      headerName: 'Ngày giờ tạo',
      width: 160,
      sort: 'desc',
      valueFormatter: (params) => {
        if (!params.value) return ''
        const date = new Date(params.value)
        const hours = String(date.getHours()).padStart(2, '0')
        const minutes = String(date.getMinutes()).padStart(2, '0')
        const day = String(date.getDate()).padStart(2, '0')
        const month = String(date.getMonth() + 1).padStart(2, '0')
        const year = date.getFullYear()
        return `${hours}:${minutes} ${day}/${month}/${year}`
      }
    }
  ]

  return (
    <div className="flex flex-col h-full relative">
      <div className="flex justify-between items-center mb-1 pb-1">
        <div className="flex gap-1.5">
          <Button
            onClick={handleDelete}
            size="sm"
            disabled={selectedRows.length === 0}
            className="!px-2 !py-1 !h-8 !text-xs !bg-red-600 hover:!bg-red-700 !text-white"
          >
            <Trash2 className="h-3.5 w-3.5 mr-1" />
            Xóa ({selectedRows.length})
          </Button>
          <Button
            onClick={loadData}
            size="sm"
            disabled={loading}
            className="!px-2 !py-1 !h-8 !text-xs !bg-gray-600 hover:!bg-gray-700 !text-white"
          >
            <RefreshCw className={`h-3.5 w-3.5 mr-1 ${loading ? 'animate-spin' : ''}`} />
            Tải lại
          </Button>
        </div>
        <div className="text-xs text-gray-600">
          Tổng: {data.length} bản ghi
        </div>
      </div>

      {loading && (
        <div className="absolute inset-0 flex items-center justify-center z-50 pointer-events-none">
          <div className="bg-white rounded-lg px-6 py-4 flex flex-col items-center gap-3 shadow-2xl border border-gray-200 pointer-events-auto">
            <Loader2 className="w-10 h-10 animate-spin text-blue-600" />
            <span className="text-sm font-medium text-gray-700">Đang tải...</span>
          </div>
        </div>
      )}

      {!hasLoaded ? (
        <div className="flex flex-col items-center justify-center h-full text-gray-500 gap-3">
          <p>Nhấn nút "Tải lại" để xem dữ liệu hàng chờ</p>
          <Button
            onClick={loadData}
            size="sm"
            className="!px-3 !py-2 !h-9 !text-sm !bg-blue-600 hover:!bg-blue-700 !text-white"
          >
            <RefreshCw className="h-4 w-4 mr-2" />
            Tải dữ liệu
          </Button>
        </div>
      ) : (
        <StandardDataTable
          columnDefs={columns}
          rowData={data}
          paginationPageSize={50}
          rowSelection={{
            mode: 'multiRow',
            checkboxes: true,
            headerCheckbox: true,
            selectAll: 'filtered',
            enableClickSelection: false
          }}
          selectionColumnDef={{
            width: 50,
            pinned: 'left',
            resizable: false,
            suppressHeaderMenuButton: true,
            cellClass: 'ag-center-aligned',
            headerClass: 'ag-center-aligned'
          }}
          onGridReady={(params) => {
            gridRef.current = params.api
            params.api.addEventListener('selectionChanged', () => {
              const selectedNodes = params.api.getSelectedNodes()
              setSelectedCount(selectedNodes.length)
            })
          }}
          onSelectionChanged={(event) => {
            const selected = event.api.getSelectedRows()
            setSelectedRows(selected)
          }}
        />
      )}
    </div>
  )
}
