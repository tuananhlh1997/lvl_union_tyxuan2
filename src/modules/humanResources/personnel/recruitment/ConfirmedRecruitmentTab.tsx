import React, { useState, useMemo, useRef } from 'react'
import { Button } from '@/components/ui/button'
import type { ColDef } from 'ag-grid-community'
import { useToast } from '@/components/ui/use-toast'
import { StandardDataTable, TABLE_HEADER_STYLE } from '@/shared/components'
import { useTransferRecruitment, useConfirmRecruitment } from './hooks'
import type { Recruitment } from './api'
import TransferConfirmDialog from './TransferConfirmDialog'

const ITEMS_PER_PAGE = 50

const formatDate = (dateString?: string | null) => {
  if (!dateString) return ''
  const date = new Date(dateString)
  if (isNaN(date.getTime())) return dateString
  const day = String(date.getDate()).padStart(2, '0')
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const year = date.getFullYear()
  return `${day}/${month}/${year}`
}

interface ConfirmedRecruitmentTabProps {
  recruitments: Recruitment[]
  isLoading: boolean
  onRefresh?: () => void
}

export default function ConfirmedRecruitmentTab({ recruitments, isLoading, onRefresh }: ConfirmedRecruitmentTabProps) {
  const { toast } = useToast()
  const transferMutation = useTransferRecruitment()
  const confirmMutation = useConfirmRecruitment()
  const gridRef = useRef<any>(null)
  const [selectedCount, setSelectedCount] = useState(0)
  const [showTransferDialog, setShowTransferDialog] = useState(false)
  const [transferData, setTransferData] = useState<Recruitment[] | null>(null)

  const confirmedRecruitments = useMemo(() => {
    return recruitments.filter(r => r.confirm)
  }, [recruitments])

  const handleTransferClick = (recruitment: Recruitment) => {
    console.log('Transfer single recruitment:', recruitment)
    setTransferData([recruitment])
    setShowTransferDialog(true)
  }

  const handleUnconfirmClick = async (recruitment: Recruitment) => {
    try {
      await confirmMutation.mutateAsync({ id: recruitment.id, isConfirmed: false })
      toast({
        title: 'Thành công',
        description: 'Bỏ xác nhận thành công',
        variant: 'success',
      })
    } catch (err) {
      const errorMsg = (err as any)?.response?.data?.messageVi || 'Thao tác thất bại'
      toast({
        title: 'Lỗi',
        description: errorMsg,
        variant: 'destructive',
      })
    }
  }

  const handleTransferSelected = () => {
    if (!gridRef.current) return
    
    const selectedNodes = gridRef.current.getSelectedNodes() || []
    const selectedData = selectedNodes.map((node: any) => node.data)

    console.log('Transfer multiple recruitments:', selectedData)

    if (selectedData.length === 0) {
      toast({
        title: 'Thông báo',
        description: 'Không có hồ sơ nào để chuyển',
        variant: 'default',
      })
      return
    }

    setTransferData(selectedData)
    setShowTransferDialog(true)
  }

  const handleConfirmTransfer = async () => {
    if (!transferData) return

    console.log('Confirming transfer for:', transferData)
    console.log('Transfer IDs:', transferData.map(r => r.id))

    try {
      const results = await Promise.all(
        transferData.map((r: Recruitment) => {
          console.log('Transferring recruitment ID:', r.id)
          return transferMutation.mutateAsync(r.id)
        })
      )
      console.log('Transfer results:', results)
      
      toast({
        title: 'Thành công',
        description: `Chuyển ${transferData.length} hồ sơ thành công`,
        variant: 'success',
      })
      setShowTransferDialog(false)
      setTransferData(null)
      if (gridRef.current) {
        gridRef.current.deselectAll()
        setSelectedCount(0)
      }
      // Refresh data after transfer
      onRefresh?.()
    } catch (err) {
      console.error('Transfer error:', err)
      console.error('Error response:', (err as any)?.response)
      console.error('Error response data:', (err as any)?.response?.data)
      console.error('Error response status:', (err as any)?.response?.status)
      console.error('Error message:', (err as any)?.message)
      
      const errorMsg = (err as any)?.response?.data?.messageVi || 
                       (err as any)?.response?.data?.message || 
                       (err as any)?.message || 
                       'Chuyển thông tin tuyển dụng thất bại'
      toast({
        title: 'Lỗi',
        description: errorMsg,
        variant: 'destructive',
      })
    }
  }

  const columns: ColDef[] = useMemo(() => [
    {
      headerName: 'Thao tác',
      width: 120,
      pinned: 'left',
      lockPosition: 'left',
      cellClass: 'ag-center-aligned',
      headerClass: 'ag-center-aligned',
      headerComponent: () => {
        return selectedCount > 0 ? (
          <div className="flex items-center justify-center gap-2">
            <span className="text-sm font-medium">{selectedCount}</span>
            <Button
              onClick={handleTransferSelected}
              size="sm"
              className="!px-2 !py-1 !h-6 !text-xs !bg-blue-600 hover:!bg-blue-700"
              disabled={transferMutation.isPending}
            >
              Chuyển
            </Button>
          </div>
        ) : (
          <span>Thao tác</span>
        )
      },
      cellRenderer: (params: any) => (
        <div className="flex items-center justify-center gap-1">
          <button
            onClick={() => handleTransferClick(params.data)}
            disabled={transferMutation.isPending || params.data.daChuyen}
            className="px-1.5 py-0.5 rounded text-xs bg-blue-500 hover:bg-blue-600 text-white disabled:opacity-50 transition-colors"
            title="Chuyển vào hệ thống"
          >
            Chuyển
          </button>
          <button
            onClick={() => handleUnconfirmClick(params.data)}
            disabled={confirmMutation.isPending || params.data.daChuyen}
            className="px-1.5 py-0.5 rounded bg-red-500 hover:bg-red-600 cursor-pointer disabled:opacity-50 transition-colors"
            title="Bỏ xác nhận"
          >
            <svg className="w-3.5 h-3.5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
      ) as any,
    },
    {
      headerName: 'STT',
      width: 70,
      pinned: 'left',
      lockPosition: 'left',
      valueGetter: (params) => (params.node?.rowIndex || 0) + 1,
      cellStyle: { textAlign: 'center' }
    },
    { field: 'id', headerName: 'Mã HS', width: 120, pinned: 'left', filter: true },
    {
      field: 'ngayPv',
      headerName: 'Ngày PV',
      width: 120,
      pinned: 'left',
      valueFormatter: (params) => formatDate(params.value)
    },
    { field: 'loaiCongViec', headerName: 'Loại CV', pinned: 'left', width: 150 },
    { field: 'hoTen', headerName: 'Họ và Tên', width: 200, pinned: 'left', filter: true },
    {
      field: 'ngaySinh',
      headerName: 'Ngày sinh',
      width: 120,
      valueFormatter: (params) => formatDate(params.value)
    },
    { field: 'gioiTinh', headerName: 'Giới tính', width: 100 },
    { field: 'cccd', headerName: 'CCCD', width: 130 },
    { field: 'cmnd', headerName: 'CMND', width: 130 },
    { field: 'sdt', headerName: 'SĐT', width: 120 },
    { field: 'dtdd', headerName: 'ĐT di động', width: 120 },
    { field: 'diaChi', headerName: 'Địa chỉ', width: 250 },
    { field: 'queQuan', headerName: 'Quê quán', width: 250 },
    { field: 'hocVan', headerName: 'Học vấn', width: 100 },
    { field: 'chuyenMon', headerName: 'Chuyên môn', width: 120 },
    {
      field: 'ngayDiLamChinhThuc',
      headerName: 'Ngày đi làm',
      width: 120,
      valueFormatter: (params) => formatDate(params.value)
    },
    { field: 'ghiChu', headerName: 'Ghi chú', width: 200 },
  ], [transferMutation.isPending, confirmMutation.isPending, selectedCount, handleTransferSelected])

  return (
    <>
      <style>{TABLE_HEADER_STYLE}</style>
      <div className="flex flex-col h-full">
        {isLoading ? (
          <div className="rounded-lg shadow flex-1 overflow-hidden flex flex-col bg-white border border-gray-200 relative">
            <div className="flex items-center justify-center h-full text-gray-500">
              <p>Đang tải...</p>
            </div>
          </div>
        ) : (
          <StandardDataTable
            columnDefs={columns}
            rowData={confirmedRecruitments}
            paginationPageSize={ITEMS_PER_PAGE}
            enableCellTextSelection={true}
            ensureDomOrder={true}
            getRowId={(params) => params.data.id}
            rowSelection={{
              mode: 'multiRow',
              checkboxes: true,
              headerCheckbox: true,
              enableClickSelection: false,
              isRowSelectable: (params: any) => !params.data?.daChuyen,
              hideDisabledCheckboxes: false
            }}
            selectionColumnDef={{
              width: 50,
              pinned: 'left',
              lockPosition: 'left',
              cellClass: 'ag-center-aligned',
              headerClass: 'ag-center-aligned'
            }}
            onGridReady={(params) => {
              gridRef.current = params.api
            }}
            onSelectionChanged={(params) => {
              const selectedRows = params.api.getSelectedRows()
              setSelectedCount(selectedRows.length)
            }}
            getRowStyle={(params) => {
              if (params.data?.daChuyen) {
                return { backgroundColor: '#dbeafe', color: '#1e40af' }
              }
              return undefined
            }}
          />
        )}
      </div>

      <TransferConfirmDialog
        open={showTransferDialog}
        onOpenChange={setShowTransferDialog}
        onConfirm={handleConfirmTransfer}
        data={transferData}
        isPending={transferMutation.isPending}
      />
    </>
  )
}
