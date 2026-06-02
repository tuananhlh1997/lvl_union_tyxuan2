import { useState, useMemo, useEffect, useCallback } from 'react'
import { Combobox } from '@/components/ui/combobox'
import { Button } from '@/components/ui/button'
import { useToast } from '@/components/ui/use-toast'
import { useLanguage } from '@/shared/i18n/useLanguage'
import { useRoles } from '../user/hooks'
import { useMenus, useRolePermissions, useSetRolePermissions, useSetSingleRolePermission } from './hooks'
import { StandardDataTable, TABLE_HEADER_STYLE } from '@/shared/components'
import { type ColDef } from 'ag-grid-community'
import { type MenuPermission } from './api'
import { Save, Loader2, CheckSquare, Square } from 'lucide-react'
import { useCurrentUserPermissions } from '@/modules/system/permission/hooks'

interface PermissionGridRow extends MenuPermission {
  menuLevel: number
  parentId?: string | null
  isLeaf?: boolean
  path?: string | null
  software?: string
  systemName?: string
  systemShortName?: string
}

// Custom styles for permission table with 36px row height
const PERMISSION_TABLE_STYLE = `
  .permission-grid .ag-row {
    height: 36px !important;
    min-height: 36px !important;
    max-height: 36px !important;
  }
  .permission-grid .ag-cell {
    line-height: 36px !important;
    display: flex !important;
    align-items: center !important;
    padding: 0 8px !important;
  }
  .permission-grid .ag-cell > * {
    line-height: normal !important;
  }
  /* Make parent rows stand out more */
  .permission-grid .ag-row.parent-row {
    background-color: rgb(243 244 246) !important;
    box-shadow: inset 3px 0 0 0 rgb(59 130 246) !important;
  }
  .permission-grid .ag-row.parent-row:hover {
    background-color: rgb(229 231 235) !important;
  }
`

// Helper to identify system based on software field
const getSystemInfo = (software?: string) => {
  if (!software) return { name: 'Hệ thống', short: 'HT' }
  const s = software.trim().toUpperCase()
  if (s === 'HR') return { name: 'Nhân sự', short: 'HR' }
  if (s === 'CD') return { name: 'Công đoàn', short: 'CD' }
  return { name: software, short: software }
}

export default function PermissionPage() {
  const { toast } = useToast()
  const { t } = useLanguage()

  const PERMISSION_COLUMNS = useMemo(() => [
    { key: 'canView', label: t.permission.view || 'Xem' },
    { key: 'canAdd', label: t.permission.addPermission || 'Thêm' },
    { key: 'canEdit', label: t.permission.edit || 'Sửa' },
    { key: 'canDelete', label: t.permission.deletePermission || 'Xóa' },
    { key: 'canReport', label: t.permission.report || 'Báo cáo' },
    { key: 'canExport', label: t.permission.export || 'Xuất' },
  ], [t])

  // Data Fetching
  const { data: roles = [] } = useRoles()
  const { data: allMenusData, isLoading: isLoadingMenus } = useMenus()
  const { data: userPermissions } = useCurrentUserPermissions('HT-PQ')

  // State
  const [selectedRole, setSelectedRole] = useState('')
  const { data: rolePermissionsData, isLoading: isLoadingPerms, refetch: refetchPerms } = useRolePermissions(selectedRole)

  const allMenus = useMemo(() => allMenusData || [], [allMenusData])
  const rolePermissions = useMemo(() => rolePermissionsData || [], [rolePermissionsData])

  const setPermissionsMutation = useSetRolePermissions()
  const setSinglePermissionMutation = useSetSingleRolePermission()

  const [gridData, setGridData] = useState<PermissionGridRow[]>([])
  const [originalData, setOriginalData] = useState<Record<string, MenuPermission>>({})
  const [isDirty, setIsDirty] = useState(false)
  const [isSaving, setIsSaving] = useState(false)

  const canEdit = userPermissions?.canEdit ?? false

  // Merge Data Logic
  useEffect(() => {
    // 1. Sort Menus hierarchically
    const sortedMenus: any[] = []
    const visited = new Set<string>()

    const addMenuWithChildren = (parentId: string | null, level: number) => {
      const children = allMenus
        .filter(m => {
          if (visited.has(m.menuId)) return false
          const pID = m.parentId ? m.parentId.trim() : null
          const mID = m.menuId.trim()

          if (parentId === null) {
            return !pID || pID === mID
          }
          return pID === parentId
        })
        .sort((a, b) => {
          const orderDiff = (a.sortOrder || 0) - (b.sortOrder || 0)
          return orderDiff !== 0 ? orderDiff : a.menuId.localeCompare(b.menuId)
        })

      children.forEach(menu => {
        visited.add(menu.menuId)
        sortedMenus.push({ ...menu, menuLevel: level })
        addMenuWithChildren(menu.menuId, level + 1)
      })
    }

    // Add orphans or roots
    addMenuWithChildren(null, 1)

    // Handle orphans if any (menus with parentId but parent not found/visited)
    const orphans = allMenus.filter(m => !visited.has(m.menuId))
    orphans.forEach(m => sortedMenus.push({ ...m, menuLevel: 1 }))

    // 2. Merge with Role Permissions
    const merged: PermissionGridRow[] = sortedMenus.map(menu => {
      // Robust find: trim spaces and check case insensitive if needed
      const existingPerm = rolePermissions.find(p =>
        p.menuId.trim().toLowerCase() === menu.menuId.trim().toLowerCase()
      )

      const systemInfo = getSystemInfo(menu.software)

      return {
        menuId: menu.menuId,
        menuName: menu.menuName,
        menuLevel: menu.menuLevel,
        parentId: menu.parentId,
        path: menu.path,
        software: menu.software,
        systemName: systemInfo.name,
        systemShortName: systemInfo.short,
        roleId: selectedRole,
        // Permissions defaults - use existing if found, else false
        canView: existingPerm ? existingPerm.canView : false,
        canAdd: existingPerm ? existingPerm.canAdd : false,
        canEdit: existingPerm ? existingPerm.canEdit : false,
        canDelete: existingPerm ? existingPerm.canDelete : false,
        canReport: existingPerm ? existingPerm.canReport : false,
        canExport: existingPerm ? existingPerm.canExport : false,
      }
    })

    setGridData(merged)

    // Store original state for diffing
    const originalMap: Record<string, MenuPermission> = {}
    merged.forEach(row => {
      originalMap[row.menuId] = { ...row }
    })
    setOriginalData(originalMap)
    setIsDirty(false)

  }, [allMenus, rolePermissions, selectedRole])

  // Handlers
  const handlePermissionChange = useCallback((menuId: string, field: string, value: boolean) => {
    setGridData(prev => prev.map(row =>
      row.menuId === menuId ? { ...row, [field]: value } : row
    ))
    setIsDirty(true)
  }, [])

  const handleToggleRow = useCallback((menuId: string, checked: boolean) => {
    setGridData(prev => prev.map(row => {
      if (row.menuId === menuId) {
        return {
          ...row,
          canView: checked,
          canAdd: checked,
          canEdit: checked,
          canDelete: checked,
          canReport: checked,
          canExport: checked,
        }
      }
      return row
    }))
    setIsDirty(true)
  }, [])

  const handleToggleColumn = useCallback((field: string, checked: boolean) => {
    setGridData(prev => prev.map(row => ({
      ...row,
      [field]: checked
    })))
    setIsDirty(true)
  }, [])

  const handleSave = async () => {
    if (!selectedRole) return

    // Find changed rows
    const changes: MenuPermission[] = []
    gridData.forEach(row => {
      const original = originalData[row.menuId]
      if (!original) return

      const hasChange = PERMISSION_COLUMNS.some(col =>
        row[col.key as keyof MenuPermission] !== original[col.key as keyof MenuPermission]
      )

      if (hasChange) {
        changes.push({
          menuId: row.menuId,
          menuName: row.menuName,
          roleId: selectedRole,
          canView: row.canView,
          canAdd: row.canAdd,
          canEdit: row.canEdit,
          canDelete: row.canDelete,
          canReport: row.canReport,
          canExport: row.canExport,
        })
      }
    })

    if (changes.length === 0) {
      toast({ title: t.permission.success, description: "Không có thay đổi nào để lưu", variant: "default" })
      return
    }

    try {
      setIsSaving(true)
      await Promise.all(changes.map(change =>
        setSinglePermissionMutation.mutateAsync({
          ...change,
          roleId: selectedRole
        })
      ))

      toast({
        title: t.permission.success,
        description: t.permission.saveSuccess,
        variant: 'success',
      })
      refetchPerms()
      // Update original data to reflect saved state
      const newOriginalMap = { ...originalData }
      changes.forEach(c => {
        if (newOriginalMap[c.menuId]) {
          newOriginalMap[c.menuId] = { ...newOriginalMap[c.menuId], ...c }
        }
      })
      setOriginalData(newOriginalMap)
      setIsDirty(false)
    } catch (err) {
      console.error(err)
      const errorMsg = (err as any)?.response?.data?.messageVi || (err instanceof Error ? err.message : t.permission.saveFailed)
      toast({
        title: t.permission.error,
        description: errorMsg,
        variant: 'destructive',
      })
    } finally {
      setIsSaving(false)
    }
  }

  // Column Definitions
  const columns = useMemo<ColDef<PermissionGridRow>[]>(() => [
    {
      headerName: t.permission.menu,
      field: 'menuName',
      width: 250,
      pinned: 'left',
      cellClass: 'outline-none flex items-center',
      headerClass: 'ag-center-aligned',
      cellRenderer: (params: any) => {
        const level = params.data.menuLevel || 1
        const isParent = level === 1
        return (
          <div style={{ marginLeft: `${(level - 1) * 20}px` }} className="flex items-center gap-2 h-full">
            <span className={isParent ? 'font-bold text-gray-900' : 'text-gray-700'}>{params.value}</span>
            <span className="text-gray-400 text-[10px] ml-auto opacity-0 group-hover:opacity-100 transition-opacity">{params.data.menuId}</span>
          </div>
        )
      }
    },
    {
      headerName: 'Phân hệ',
      field: 'systemShortName',
      width: 100,
      filter: true,
      cellClass: 'text-center outline-none flex items-center justify-center',
      headerClass: 'ag-center-aligned',
      cellRenderer: (params: any) => {
        const shortName = params.value || 'HT'
        const fullName = params.data.systemName || 'Hệ thống'

        // Match sidebar badge styling exactly
        let badgeClass = 'bg-purple-600 text-white'
        if (shortName === 'HR') badgeClass = 'bg-blue-600 text-white'
        if (shortName === 'CD') badgeClass = 'bg-red-600 text-white'

        return (
          <div className="flex items-center justify-center h-full">
            <span
              className={`text-[10px] px-2 py-0.5 rounded-full font-bold tracking-wide shadow-sm ${badgeClass}`}
              title={fullName}
            >
              {shortName}
            </span>
          </div>
        )
      }
    },
    {
      headerName: 'Full',
      width: 80,
      cellClass: 'text-center outline-none flex items-center justify-center',
      headerClass: 'ag-center-aligned',
      cellRenderer: (params: any) => {
        const isAllChecked = PERMISSION_COLUMNS.every(c => params.data[c.key])
        return (
          <div className="flex justify-center items-center h-full">
            <input
              type="checkbox"
              checked={isAllChecked}
              disabled={!canEdit}
              onChange={(e) => handleToggleRow(params.data.menuId, e.target.checked)}
              className="w-4 h-4 rounded border-gray-300 text-blue-600 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:ring-offset-0 cursor-pointer disabled:cursor-not-allowed disabled:opacity-50"
            />
          </div>
        )
      }
    },
    ...PERMISSION_COLUMNS.map(col => ({
      field: col.key,
      width: 90,
      headerComponent: (params: any) => (
        <div className="flex items-center justify-center gap-0.5 w-full h-full">
          <span className="text-xs font-medium">{params.displayName}</span>
          {canEdit && (
            <>
              <div
                className="cursor-pointer hover:bg-gray-200 rounded p-0.5 transition-colors"
                title={`Chọn tất cả ${params.displayName}`}
                onClick={(e) => {
                  e.stopPropagation();
                  handleToggleColumn(col.key, true)
                }}
              >
                <CheckSquare className="w-3 h-3 text-green-600" />
              </div>
              <div
                className="cursor-pointer hover:bg-gray-200 rounded p-0.5 transition-colors"
                title={`Bỏ chọn tất cả ${params.displayName}`}
                onClick={(e) => {
                  e.stopPropagation();
                  handleToggleColumn(col.key, false)
                }}
              >
                <Square className="w-3 h-3 text-red-600" />
              </div>
            </>
          )}
        </div>
      ),
      headerName: col.label,
      cellClass: 'text-center outline-none flex items-center justify-center',
      headerClass: 'ag-center-aligned',
      cellRenderer: (params: any) => (
        <div className="flex justify-center items-center h-full py-0">
          <input
            type="checkbox"
            checked={!!params.value}
            disabled={!canEdit}
            onChange={(e) => handlePermissionChange(params.data.menuId, col.key, e.target.checked)}
            className="w-4 h-4 rounded border-gray-300 text-blue-600 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:ring-offset-0 cursor-pointer disabled:cursor-not-allowed disabled:opacity-50"
          />
        </div>
      )
    } as ColDef))
  ], [canEdit, t, handlePermissionChange, handleToggleRow, handleToggleColumn, PERMISSION_COLUMNS])

  return (
    <>
      <style>{TABLE_HEADER_STYLE}</style>
      <style>{PERMISSION_TABLE_STYLE}</style>
      <div className="flex flex-col h-full bg-white" style={{ paddingTop: '0rem', paddingBottom: '0rem' }}>
        {/* Header Toolbar - Matching EducationPage style */}
        <div className="flex justify-between items-center mb-1 pb-1 gap-2">
          <div className="flex gap-1.5 items-center">
            <div className="w-72">
              <Combobox
                options={roles.map((role) => ({ value: role.roleId, label: role.roleName }))}
                value={selectedRole}
                onValueChange={setSelectedRole}
                placeholder={t.permission.selectRole || 'Chọn vai trò...'}
                compact
              />
            </div>

            {isDirty && (
              <span className="text-xs font-medium text-amber-600 bg-amber-50 px-2.5 py-1 rounded-full border border-amber-200 animate-pulse shadow-sm">
                Chưa lưu
              </span>
            )}
          </div>

          <div className="flex gap-1.5">
            <Button
              onClick={handleSave}
              disabled={!isDirty || isSaving || !canEdit || !selectedRole}
              size="sm"
              className="!px-2 !py-1 !h-8 !text-xs !bg-blue-600 hover:!bg-blue-700 !text-white"
            >
              {isSaving ? <Loader2 className="h-3.5 w-3.5 mr-1 animate-spin" /> : <Save className="h-3.5 w-3.5 mr-1" />}
              {t.permission.save || 'Lưu'}
            </Button>
          </div>
        </div>

        {/* Main Content */}
        {!selectedRole ? (
          <div className="rounded-lg shadow flex-1 overflow-hidden flex flex-col bg-white border border-gray-200 relative">
            <div className="flex items-center justify-center h-full text-gray-500">
              <div className="text-center">
                <p className="text-sm mb-1">Chọn vai trò để bắt đầu phân quyền</p>
                <p className="text-xs text-gray-400">Sử dụng dropdown phía trên để chọn vai trò</p>
              </div>
            </div>
          </div>
        ) : isLoadingMenus || isLoadingPerms ? (
          <div className="rounded-lg shadow flex-1 overflow-hidden flex flex-col bg-white border border-gray-200 relative">
            <div className="flex items-center justify-center h-full">
              <div className="flex flex-col items-center gap-3">
                <Loader2 className="w-8 h-8 text-blue-600 animate-spin" />
                <p className="text-sm text-gray-500">Đang tải dữ liệu phân quyền...</p>
              </div>
            </div>
          </div>
        ) : (
          <div className="permission-grid rounded-lg shadow flex-1 overflow-hidden flex flex-col bg-white border border-gray-200">
            <StandardDataTable
              getRowId={(params: any) => params.data.menuId}
              rowData={gridData}
              columnDefs={columns as ColDef[]}
              getRowClass={(params: any) => {
                const isParent = params.data.menuLevel === 1
                const baseClass = isParent ? 'parent-row font-semibold' : ''
                const hoverClass = isParent ? '' : 'hover:bg-blue-50/30'
                return `${baseClass} ${hoverClass} transition-colors`
              }}
              suppressRowClickSelection={true}
              rowHeight={36}
              showWrapper={false}
            />
          </div>
        )}
      </div>
    </>
  )
}
