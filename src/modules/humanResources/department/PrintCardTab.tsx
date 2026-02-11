import { useState, useMemo, useEffect } from 'react'
import { usePrintCardDepartments, useUpdatePrintCardDepartment } from './departmentHooks'
import { StandardDataTable } from '@/shared/components'
import type { ColDef } from 'ag-grid-community'
import type { PrintCardDepartment } from './departmentApi'
import { useToast } from '@/components/ui/use-toast'
import { Combobox } from '@/components/ui/combobox'
import { Button } from '@/components/ui/button'
import { useSessionStorage } from '@/shared/useSessionStorage'
import { Search } from 'lucide-react'

export default function PrintCardTab() {
  const { toast } = useToast()
  const { data: departments = [], isLoading } = usePrintCardDepartments()
  const updateMutation = useUpdatePrintCardDepartment()
  const [searchText, setSearchText] = useSessionStorage('printCard_searchText', '')
  const [pendingChanges, setPendingChanges] = useState<Map<string, Partial<PrintCardDepartment>>>(new Map())

  // Clear pending changes when component unmounts
  useEffect(() => {
    return () => {
      setPendingChanges(new Map())
    }
  }, [])

  const filteredData = useMemo(() => {
    const data = departments.map(d => {
      const changes = pendingChanges.get(d.department_ID)
      return changes ? { ...d, ...changes } : d
    })
    if (!searchText) return data
    const search = searchText.toLowerCase()
    return data.filter(d =>
      d.department_ID.toLowerCase().includes(search) ||
      d.department_Name.toLowerCase().includes(search) ||
      d.factory.toLowerCase().includes(search)
    )
  }, [departments, searchText, pendingChanges])

  const handleChange = (id: string, field: keyof PrintCardDepartment, value: any) => {
    setPendingChanges(prev => {
      const newChanges = new Map(prev)
      const existing = newChanges.get(id) || {}
      newChanges.set(id, { ...existing, [field]: value })
      return newChanges
    })
  }

  const handleSaveAll = async () => {
    if (pendingChanges.size === 0) {
      toast({
        title: 'Thông báo',
        description: 'Không có thay đổi nào',
        variant: 'default',
      })
      return
    }

    try {
      const updates = Array.from(pendingChanges.entries()).map(([id, changes]) => {
        const apiData: any = {}
        if ('carD_PHOTO' in changes) {
          apiData.cardPhoto = changes.carD_PHOTO
        }
        if ('choose_Department' in changes) {
          apiData.isDepartment = changes.choose_Department
        }
        return updateMutation.mutateAsync({ id, data: apiData })
      })

      await Promise.all(updates)
      setPendingChanges(new Map())
      toast({
        title: 'Thành công',
        description: `Đã cập nhật ${pendingChanges.size} đơn vị`,
        variant: 'success',
      })
    } catch (err) {
      toast({
        title: 'Lỗi',
        description: 'Cập nhật thất bại',
        variant: 'destructive',
      })
    }
  }

  const columns: ColDef<PrintCardDepartment>[] = useMemo(() => [
    {
      field: 'department_ID',
      headerName: 'Mã Đơn Vị',
      width: 120,
      pinned: 'left',
      filter: true,
    },
    {
      field: 'department_Name',
      headerName: 'Tên Đơn Vị',
      width: 200,
      pinned: 'left',
      filter: true,
    },
    {
      field: 'factory',
      headerName: 'Xưởng',
      width: 100,
      filter: true,
    },
    {
      field: 'carD_PHOTO',
      headerName: 'Màu Thẻ',
      width: 150,
      cellRenderer: (params: any) => (
        <div className="flex items-center h-full">
          <Combobox
            options={[
              { value: 'BLUE', label: 'BLUE' },
              { value: 'RED', label: 'RED' },
              { value: 'WHITE', label: 'WHITE' },
            ]}
            value={params.value || ''}
            onValueChange={(value) => handleChange(params.data.department_ID, 'carD_PHOTO', value)}
            placeholder="Chọn màu"
            compact
          />
        </div>
      ),
    },
    {
      field: 'choose_Department',
      headerName: 'Chọn Đơn Vị',
      width: 120,
      cellClass: 'ag-center-aligned',
      headerClass: 'ag-center-aligned',
      cellRenderer: (params: any) => (
        <div className="flex items-center justify-center w-full h-full">
          <input
            type="checkbox"
            checked={params.value || false}
            onChange={(e) => handleChange(params.data.department_ID, 'choose_Department', e.target.checked)}
            className="w-4 h-4 rounded border-2 border-gray-400 text-blue-600 cursor-pointer"
            style={{ accentColor: '#2563eb' }}
          />
        </div>
      ),
    },
  ], [])

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-full">
        <p className="text-gray-500">Đang tải...</p>
      </div>
    )
  }

  return (
    <div className="flex flex-col h-full">
      <div className="flex justify-between items-center mb-1 pb-1">
        <div className="relative">
          <Search className="absolute left-2 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-gray-400" />
          <input
            type="text"
            placeholder="Tìm theo mã, tên đơn vị, xưởng..."
            value={searchText}
            onChange={(e) => setSearchText(e.target.value)}
            className="pl-8 pr-3 py-1 border border-gray-300 rounded text-xs focus:outline-none focus:ring-1 focus:ring-gray-400 placeholder-gray-400 w-64 h-8"
          />
        </div>
        <div className="flex gap-1.5">
          {pendingChanges.size > 0 && (
            <span className="text-xs text-gray-600 flex items-center">
              {pendingChanges.size} thay đổi chưa lưu
            </span>
          )}
          <Button
            onClick={handleSaveAll}
            size="sm"
            className="!px-2 !py-1 !h-8 !text-xs !bg-blue-600 hover:!bg-blue-700 !text-white"
            disabled={pendingChanges.size === 0 || updateMutation.isPending}
          >
            {updateMutation.isPending ? 'Đang lưu...' : 'Lưu thay đổi'}
          </Button>
        </div>
      </div>

      <StandardDataTable
        rowData={filteredData}
        columnDefs={columns}
        paginationPageSize={50}
      />
    </div>
  )
}
