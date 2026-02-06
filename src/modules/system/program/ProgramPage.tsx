import React, { useState, useEffect, type JSX, useMemo } from 'react'
import { type WebMenu } from './api'
import { Button } from '@/components/ui/button'
import { Download, Plus, Users, Building2 } from 'lucide-react'
import type { ColDef } from 'ag-grid-community'
import AddProgramDialog from './AddProgramDialog'
import EditProgramDialog from './EditProgramDialog'
import DeleteProgramDialog from './DeleteProgramDialog'
import { useToast } from '@/components/ui/use-toast'
import { useSessionStorage } from '@/shared/useSessionStorage'
import { useMenus } from './hooks'
import { useCurrentUserPermissions } from '@/modules/system/permission/hooks'
import { useLanguage } from '@/shared/i18n/useLanguage'
import { StandardDataTable, TABLE_HEADER_STYLE } from '@/shared/components'
import * as LucideIcons from 'lucide-react'

const getIconComponent = (iconName: string) => {
  if (!iconName) return null
  const pascalCase = iconName.split('-').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join('')
  const Icon = (LucideIcons as Record<string, any>)[pascalCase]
  return Icon ? <Icon size={16} /> : null
}

export default function ProgramPage() {
  const { toast } = useToast()
  const { data: menus = [], isLoading } = useMenus()
  const { data: permissions } = useCurrentUserPermissions('HT-CT')
  const { t } = useLanguage()
  const [showAddModal, setShowAddModal] = useState(false)
  const [editingMenu, setEditingMenu] = useState<WebMenu | null>(null)
  const [showEditModal, setShowEditModal] = useState(false)
  const [deletingMenu, setDeletingMenu] = useState<WebMenu | null>(null)
  const [showDeleteModal, setShowDeleteModal] = useState(false)
  const [searchTerm, setSearchTerm] = useSessionStorage('program_searchTerm', '')
  const [contextMenu, setContextMenu] = useState<{ x: number; y: number; menuId: string } | null>(null)
  const [parentMenuForAdd, setParentMenuForAdd] = useState<string | null>(null)
  const [softwareFilter, setSoftwareFilter] = useSessionStorage('program_softwareFilter', 'HR')
  const ITEMS_PER_PAGE = 50

  const canAdd = permissions?.can_Add ?? false
  const canEdit = permissions?.can_Edit ?? false
  const canDelete = permissions?.can_Delete ?? false

  useEffect(() => {
    const handleClickOutside = () => setContextMenu(null)
    document.addEventListener('click', handleClickOutside)
    return () => document.removeEventListener('click', handleClickOutside)
  }, [])

  const handleDelete = (menu: WebMenu) => {
    const hasChildren = menus.some(m => m.parent_ID === menu.menu_ID)
    if (hasChildren) {
      toast({
        title: t.program.error,
        description: 'Không thể xóa chương trình cha khi còn chương trình con',
        variant: 'destructive',
      })
      return
    }
    setDeletingMenu(menu)
    setShowDeleteModal(true)
  }

  const handleContextMenu = (e: React.MouseEvent, menuId: string) => {
    e.preventDefault()
    setContextMenu({ x: e.clientX, y: e.clientY, menuId })
  }

  const handleAddChild = (parentId: string) => {
    setParentMenuForAdd(parentId)
    setShowAddModal(true)
    setContextMenu(null)
  }

  const columns = useMemo<ColDef<WebMenu>[]>(() => [
    {
      headerName: 'Thao tác',
      width: 100,
      pinned: 'left',
      cellClass: 'ag-center-aligned',
      headerClass: 'ag-center-aligned',
      cellRenderer: (params: any) => {
        const hasChildren = menus.some(m => m.parent_ID === params.data.menu_ID)
        const isDeleteDisabled = !canDelete || hasChildren

        return (
          <div className="flex gap-1 justify-center items-center">
            <button
              onClick={() => handleAddChild(params.data.menu_ID)}
              className="p-1 rounded hover:bg-blue-100"
              title={t.program.add}
              disabled={!canAdd}
            >
              <svg className={`w-4 h-4 ${canAdd ? 'text-blue-600' : 'text-gray-400'}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
              </svg>
            </button>
            <button
              onClick={() => { setEditingMenu(params.data); setShowEditModal(true); }}
              className="p-1 rounded hover:bg-yellow-100"
              title={t.program.edit}
              disabled={!canEdit}
            >
              <svg className={`w-4 h-4 ${canEdit ? 'text-yellow-600' : 'text-gray-400'}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
              </svg>
            </button>
            <button
              onClick={() => handleDelete(params.data)}
              className={`p-1 rounded ${isDeleteDisabled ? 'cursor-not-allowed' : 'hover:bg-red-100'}`}
              title={hasChildren ? "Không thể xóa khi có menu con" : t.program.delete}
              disabled={isDeleteDisabled}
            >
              <svg className={`w-4 h-4 ${isDeleteDisabled ? 'text-gray-400' : 'text-red-600'}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
              </svg>
            </button>
          </div>
        )
      },
    },
    {
      field: 'menu_ID',
      headerName: t.program.programCode,
      width: 150,
      pinned: 'left',
      filter: true,
      cellClass: (params: any) => {
        const hasChildren = params.data.menu_Level === 1 && menus.some(m => m.parent_ID === params.data.menu_ID)
        return hasChildren ? 'font-bold text-red-700' : ''
      }
    },
    {
      field: 'menu_Name',
      headerName: t.program.programName,
      width: 250,
      pinned: 'left',
      filter: true,
      cellClass: (params: any) => {
        const hasChildren = params.data.menu_Level === 1 && menus.some(m => m.parent_ID === params.data.menu_ID)
        return hasChildren ? 'font-bold text-red-700' : ''
      }
    },
    {
      field: 'menu_Name_EN',
      headerName: 'Tên EN',
      width: 250,
      filter: true,
      cellClass: (params: any) => {
        const hasChildren = params.data.menu_Level === 1 && menus.some(m => m.parent_ID === params.data.menu_ID)
        return hasChildren ? 'font-bold text-red-700' : ''
      }
    },
    {
      field: 'menu_Level',
      headerName: t.program.level,
      width: 100,
      filter: true,
      cellClass: (params: any) => {
        const hasChildren = params.data.menu_Level === 1 && menus.some(m => m.parent_ID === params.data.menu_ID)
        return hasChildren ? 'font-bold text-red-700' : ''
      }
    },
    {
      field: 'software',
      headerName: t.program.software,
      width: 110,
      filter: true,
      valueFormatter: (params: any) => params.value || '-',
      cellClass: (params: any) => {
        const hasChildren = params.data.menu_Level === 1 && menus.some(m => m.parent_ID === params.data.menu_ID)
        return hasChildren ? 'font-bold text-red-700' : ''
      }
    },
    {
      field: 'is_Active',
      headerName: t.program.status,
      width: 120,
      filter: true,
      cellRenderer: (params: any) => {
        const hasChildren = params.data.menu_Level === 1 && menus.some(m => m.parent_ID === params.data.menu_ID)
        return (
          <span className={`px-1.5 py-0.5 rounded text-xs ${hasChildren ? 'font-bold' : 'font-semibold'} ${params.value ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
            {params.value ? t.program.active : t.program.inactive}
          </span>
        )
      }
    },
    {
      field: 'path',
      headerName: t.program.path,
      width: 300,
      filter: true,
      valueFormatter: (params: any) => params.value || '-',
      cellClass: (params: any) => {
        const hasChildren = params.data.menu_Level === 1 && menus.some(m => m.parent_ID === params.data.menu_ID)
        return hasChildren ? 'font-bold text-red-700' : ''
      }
    },
  ], [menus, t, canAdd, canEdit, canDelete])

  const filteredMenus = useMemo(() => {
    const filtered = menus.filter(menu =>
      (menu.menu_ID.toLowerCase().includes(searchTerm.toLowerCase()) ||
        menu.menu_Name.toLowerCase().includes(searchTerm.toLowerCase())) &&
      menu.software === softwareFilter
    )

    // Sắp xếp theo parent-child
    const sortedMenus: WebMenu[] = []
    const visited = new Set<string>()

    const addMenuWithChildren = (parentId: string | null) => {
      const children = filtered.filter(m => {
        if (visited.has(m.menu_ID)) return false
        if (parentId === null) {
          return m.parent_ID === null || m.parent_ID === m.menu_ID
        }
        return m.parent_ID === parentId
      }).sort((a, b) => {
        const orderDiff = a.sort_Order - b.sort_Order
        return orderDiff !== 0 ? orderDiff : a.menu_ID.localeCompare(b.menu_ID)
      })

      children.forEach(menu => {
        visited.add(menu.menu_ID)
        sortedMenus.push(menu)
        addMenuWithChildren(menu.menu_ID)
      })
    }

    addMenuWithChildren(null)
    return sortedMenus
  }, [menus, searchTerm, softwareFilter])

  return (
    <>
      <style>{TABLE_HEADER_STYLE}</style>
      <div className="flex flex-col h-full bg-white" style={{ paddingTop: '0rem', paddingBottom: '0rem' }}>
        <div className="relative mb-2 px-0.5">
          <div className="flex gap-4 border-b-2 border-gray-200">
            <button
              onClick={() => setSoftwareFilter('HR')}
              className={`pb-2 px-0.5 text-xs font-semibold transition-all relative ${softwareFilter === 'HR'
                ? 'text-blue-600'
                : 'text-gray-500 hover:text-gray-700'
                }`}
            >
              <span className="flex items-center gap-1.5">
                <Users className="w-3.5 h-3.5" />
                Nhân sự
              </span>
              {softwareFilter === 'HR' && (
                <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-blue-600 rounded-t" />
              )}
            </button>
            <button
              onClick={() => setSoftwareFilter('CD')}
              className={`pb-2 px-0.5 text-xs font-semibold transition-all relative ${softwareFilter === 'CD'
                ? 'text-blue-600'
                : 'text-gray-500 hover:text-gray-700'
                }`}
            >
              <span className="flex items-center gap-1.5">
                <Building2 className="w-3.5 h-3.5" />
                Công đoàn
              </span>
              {softwareFilter === 'CD' && (
                <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-blue-600 rounded-t" />
              )}
            </button>
          </div>
        </div>
        <div className="flex justify-between items-center mb-1 pb-1 gap-2">
          <input
            type="text"
            placeholder={t.program.search}
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="px-3 py-1.5 border border-gray-300 rounded text-xs focus:outline-none focus:ring-1 focus:ring-gray-400 placeholder-gray-400 w-64"
          />
          <Button onClick={() => setShowAddModal(true)} size="sm" className="!px-2 !py-1 !h-8 !text-xs !bg-blue-600 hover:!bg-blue-700 !text-white" disabled={!canAdd}>
            <Plus className="h-3.5 w-3.5 mr-1" />
            {t.program.add}
          </Button>
        </div>

        {isLoading ? (
          <div className="flex items-center justify-center h-full text-gray-500">
            <div className="text-center">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
              <p>{t.program.loading}</p>
            </div>
          </div>
        ) : (
          <>
            <style>
              {`
                .ag-row.parent-menu-row .ag-cell {
                  background-color: #fee2e2 !important;
                }
                .ag-row.parent-menu-row .ag-cell[col-id="0"] {
                  background-color: white !important;
                }
              `}
            </style>
            <StandardDataTable
              key="program-table"
              rowData={filteredMenus}
              columnDefs={columns}
              paginationPageSize={ITEMS_PER_PAGE}
              getRowClass={(params: any) => {
                const hasChildren = params.data.menu_Level === 1 && menus.some(m => m.parent_ID === params.data.menu_ID)
                return hasChildren ? 'parent-menu-row' : ''
              }}
            />
          </>
        )}

        {contextMenu && (
          <div
            className="fixed z-50 rounded-lg shadow-xl border bg-white border-gray-200 overflow-hidden min-w-max"
            style={{ top: `${contextMenu.y}px`, left: `${contextMenu.x}px` }}
          >
            <button
              onClick={() => handleAddChild(contextMenu.menuId)}
              className={`flex items-center gap-2 w-full text-left px-4 py-2.5 text-sm font-medium transition-colors ${canAdd ? 'text-blue-600 hover:bg-blue-50' : 'text-gray-400 cursor-not-allowed'
                }`}
              disabled={!canAdd}
            >
              <Plus size={16} />
              {t.program.add}
            </button>
          </div>
        )}

        <AddProgramDialog open={showAddModal} onOpenChange={(open) => {
          setShowAddModal(open)
          if (!open) setParentMenuForAdd(null)
        }} menus={menus} parentMenuId={parentMenuForAdd} softwareFilter={softwareFilter} />
        <EditProgramDialog open={showEditModal} menu={editingMenu} onOpenChange={setShowEditModal} menus={menus} />

        <DeleteProgramDialog
          open={showDeleteModal}
          onOpenChange={setShowDeleteModal}
          data={deletingMenu}
        />
      </div>
    </>
  )
}