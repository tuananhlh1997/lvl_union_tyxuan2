import React, { useState, useEffect, type JSX, useMemo } from 'react'
import { type WebMenu } from './api'
import { Button } from '@/components/ui/button'
import { Download, Plus } from 'lucide-react'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import AddProgramDialog from './AddProgramDialog'
import EditProgramDialog from './EditProgramDialog'
import { useToast } from '@/components/ui/use-toast'
import { useSessionStorage } from '@/shared/useSessionStorage'
import { useMenus, useDeleteMenu } from './hooks'
import { useCurrentUserPermissions } from '@/modules/system/permission/hooks'
import { useLanguage } from '@/shared/i18n/useLanguage'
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
  const deleteMenuMutation = useDeleteMenu()
  const { data: permissions } = useCurrentUserPermissions('HT-CT')
  const { t } = useLanguage()
  const [showAddModal, setShowAddModal] = useState(false)
  const [editingMenu, setEditingMenu] = useState<WebMenu | null>(null)
  const [showEditModal, setShowEditModal] = useState(false)
  const [deleteConfirmMenuId, setDeleteConfirmMenuId] = useState<string | null>(null)
  const [searchTerm, setSearchTerm] = useSessionStorage('program_searchTerm', '')
  const [contextMenu, setContextMenu] = useState<{ x: number; y: number; menuId: string } | null>(null)
  const [parentMenuForAdd, setParentMenuForAdd] = useState<string | null>(null)
  const [currentPage, setCurrentPage] = useState(1)
  const ITEMS_PER_PAGE = 50

  const canAdd = permissions?.can_Add ?? false
  const canEdit = permissions?.can_Edit ?? false
  const canDelete = permissions?.can_Delete ?? false

  useEffect(() => {
    const handleClickOutside = () => setContextMenu(null)
    document.addEventListener('click', handleClickOutside)
    return () => document.removeEventListener('click', handleClickOutside)
  }, [])

  const handleDelete = (menuId: string) => {
    const hasChildren = menus.some(m => m.parent_ID === menuId)
    if (hasChildren) {
      toast({
        title: t.program.error,
        description: 'Không thể xóa chương trình cha khi còn chương trình con',
        variant: 'destructive',
      })
      return
    }
    setDeleteConfirmMenuId(menuId)
  }

  const confirmDelete = async () => {
    if (!deleteConfirmMenuId) return
    try {
      await deleteMenuMutation.mutateAsync(deleteConfirmMenuId)
      toast({
        title: t.program.success,
        description: t.program.deleteSuccess,
        variant: 'success',
      })
    } catch (err) {
      const errorMsg = (err as any)?.response?.data?.messageVi || (err instanceof Error ? err.message : t.program.deleteFailed)
      toast({
        title: t.program.error,
        description: errorMsg,
        variant: 'destructive',
      })
    } finally {
      setDeleteConfirmMenuId(null)
    }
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

  const filteredMenus = menus.filter(menu =>
    menu.menu_ID.toLowerCase().includes(searchTerm.toLowerCase()) ||
    menu.menu_Name.toLowerCase().includes(searchTerm.toLowerCase())
  )

  const renderMenuRow = (menu: WebMenu) => {
    const hasChildren = menu.menu_Level === 1 && menus.some(m => m.parent_ID === menu.menu_ID)
    return (
      <TableRow key={menu.menu_ID} className={hasChildren ? 'bg-red-100' : ''} onContextMenu={(e) => handleContextMenu(e, menu.menu_ID)}>
        <TableCell className={`px-2 py-1.5 border-r border-gray-200 ${hasChildren ? 'font-bold text-red-700' : ''}`}>{menu.menu_ID}</TableCell>
        <TableCell className={`px-2 py-1.5 border-r border-gray-200 ${hasChildren ? 'font-bold text-red-700' : ''}`}>{menu.menu_Name}</TableCell>
        <TableCell className={`px-2 py-1.5 border-r border-gray-200 ${hasChildren ? 'font-bold text-red-700' : ''}`}>{menu.menu_Name_EN}</TableCell>
        <TableCell className={`px-2 py-1.5 border-r border-gray-200 ${hasChildren ? 'font-bold text-red-700' : ''}`}>{menu.menu_Level}</TableCell>
        <TableCell className={`px-2 py-1.5 border-r border-gray-200 ${hasChildren ? 'font-bold' : ''}`}>
          <span className={`px-1.5 py-0.5 rounded text-xs font-semibold ${menu.is_Active ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
            {menu.is_Active ? t.program.active : t.program.inactive}
          </span>
        </TableCell>
        <TableCell className={`px-2 py-1.5 border-r border-gray-200 ${hasChildren ? 'font-bold text-red-700' : ''}`}>{menu.path || '-'}</TableCell>
        <TableCell className={`px-2 py-1.5 border-r border-gray-200 ${hasChildren ? 'font-bold text-red-700' : ''}`}>{menu.icon ? getIconComponent(menu.icon) : '-'}</TableCell>
        <TableCell className="px-2 py-1.5 flex gap-1 border-r border-gray-200">
          <button
            className="p-1 rounded hover:bg-yellow-100 disabled:opacity-50 disabled:cursor-not-allowed"
            onClick={() => { setEditingMenu(menu); setShowEditModal(true); }}
            disabled={!canEdit}
            title={t.program.edit}
          >
            <svg className="w-4 h-4 text-yellow-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
            </svg>
          </button>
          <button
            className="p-1 rounded hover:bg-red-100 disabled:opacity-50 disabled:cursor-not-allowed"
            onClick={() => handleDelete(menu.menu_ID)}
            disabled={deleteMenuMutation.isPending || (menu.menu_Level === 1 && menus.some(m => m.parent_ID === menu.menu_ID)) || !canDelete}
            title={menu.menu_Level === 1 && menus.some(m => m.parent_ID === menu.menu_ID) ? 'Không thể xóa menu cha khi còn menu con' : t.program.delete}
          >
            <svg className="w-4 h-4 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
            </svg>
          </button>
        </TableCell>
      </TableRow>
    )
  }

  const renderMenusWithChildren = (parentId: string | null, visited = new Set<string>()): JSX.Element[] => {
    const children = filteredMenus.filter(m => {
      if (visited.has(m.menu_ID)) return false
      if (parentId === null) {
        return m.parent_ID === null || m.parent_ID === m.menu_ID
      }
      return m.parent_ID === parentId
    }).sort((a, b) => {
      if (parentId === null) {
        return a.menu_ID.localeCompare(b.menu_ID)
      }
      const orderDiff = a.sort_Order - b.sort_Order
      return orderDiff !== 0 ? orderDiff : a.menu_ID.localeCompare(b.menu_ID)
    })
    return children.flatMap((menu) => {
      const newVisited = new Set(visited)
      newVisited.add(menu.menu_ID)
      return [
        renderMenuRow(menu),
        ...renderMenusWithChildren(menu.menu_ID, newVisited),
      ]
    })
  }

  const allRows = renderMenusWithChildren(null)
  const totalPages = Math.ceil(allRows.length / ITEMS_PER_PAGE)
  const paginatedRows = useMemo(() => allRows.slice((currentPage - 1) * ITEMS_PER_PAGE, currentPage * ITEMS_PER_PAGE), [allRows, currentPage])

  useEffect(() => {
    setCurrentPage(1)
  }, [searchTerm])

  return (
    <>
      {deleteConfirmMenuId && (
        <>
          <div className="fixed inset-0 bg-black/50 z-40" />
          <div className="fixed inset-0 flex items-center justify-center z-50">
            <div className="rounded-lg shadow-lg p-6 max-w-sm bg-white">
              <h2 className="text-lg font-bold mb-4">{t.program.confirmDelete}</h2>
              <p className="text-sm mb-6 text-gray-700">{t.program.deleteMessage} <strong>{menus.find(m => m.menu_ID === deleteConfirmMenuId)?.menu_Name}</strong>?</p>
              <div className="flex gap-2 justify-end">
                <Button variant="outline" size="sm" onClick={() => setDeleteConfirmMenuId(null)} disabled={deleteMenuMutation.isPending} className="!px-3 !py-1.5 !h-8 !text-xs">
                  {t.program.cancel}
                </Button>
                <Button size="sm" variant="destructive" onClick={confirmDelete} disabled={deleteMenuMutation.isPending} className="!px-3 !py-1.5 !h-8 !text-xs">
                  {deleteMenuMutation.isPending ? t.program.deleting : t.program.delete}
                </Button>
              </div>
            </div>
          </div>
        </>
      )}
      <div className="flex flex-col h-full bg-white" style={{ paddingTop: '0rem', paddingBottom: '0rem' }}>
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
          <div className="rounded-lg shadow flex-1 overflow-hidden flex flex-col bg-white border border-gray-200">
            <div className="overflow-auto flex-1">
              <Table className="text-xs [&_thead_th]:h-auto">
                <TableHeader className="sticky top-0 z-10 bg-white">
                  <TableRow className="border-gray-200">
                    <TableHead className="border-r px-2 py-3 font-bold bg-white border-gray-200 text-black">{t.program.programCode}</TableHead>
                    <TableHead className="border-r px-2 py-3 font-bold bg-white border-gray-200 text-black">{t.program.programName}</TableHead>
                    <TableHead className="border-r px-2 py-3 font-bold bg-white border-gray-200 text-black">Tên EN</TableHead>
                    <TableHead className="border-r px-2 py-3 font-bold bg-white border-gray-200 text-black">{t.program.level}</TableHead>
                    <TableHead className="border-r px-2 py-3 font-bold bg-white border-gray-200 text-black">{t.program.status}</TableHead>
                    <TableHead className="border-r px-2 py-3 font-bold bg-white border-gray-200 text-black">{t.program.path}</TableHead>
                    <TableHead className="border-r px-2 py-3 font-bold bg-white border-gray-200 text-black">{t.program.icon}</TableHead>
                    <TableHead className="border-r px-2 py-3 font-bold bg-white border-gray-200 text-black">{t.program.actions}</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {paginatedRows}
                </TableBody>
              </Table>
            </div>
            {allRows.length > ITEMS_PER_PAGE && (
              <div className="flex items-center justify-between px-4 py-1 border-t border-gray-200 bg-white">
                <span className="text-xs text-gray-600">{allRows.length} kết quả</span>
                <div className="flex gap-1 items-center">
                  <Button size="sm" variant="outline" onClick={() => setCurrentPage(p => Math.max(1, p - 1))} disabled={currentPage === 1} className="!px-2 !py-1 !h-7 !text-xs">
                    ← Trước
                  </Button>
                  <div className="flex gap-0.5">
                    {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                      <Button
                        key={page}
                        size="sm"
                        variant={currentPage === page ? 'default' : 'outline'}
                        onClick={() => setCurrentPage(page)}
                        className={currentPage === page ? '!bg-blue-600 hover:!bg-blue-700 !text-white !px-2 !py-1 !h-7 !text-xs' : '!px-2 !py-1 !h-7 !text-xs'}
                      >
                        {page}
                      </Button>
                    ))}
                  </div>
                  <Button size="sm" variant="outline" onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))} disabled={currentPage === totalPages} className="!px-2 !py-1 !h-7 !text-xs">
                    Sau →
                  </Button>
                </div>
              </div>
            )}
          </div>
        )}

        {contextMenu && (
          <div
            className="fixed z-50 rounded-lg shadow-xl border bg-white border-gray-200 overflow-hidden min-w-max"
            style={{ top: `${contextMenu.y}px`, left: `${contextMenu.x}px` }}
          >
            <button
              onClick={() => handleAddChild(contextMenu.menuId)}
              className={`flex items-center gap-2 w-full text-left px-4 py-2.5 text-sm font-medium transition-colors ${
                canAdd ? 'text-blue-600 hover:bg-blue-50' : 'text-gray-400 cursor-not-allowed'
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
        }} menus={menus} parentMenuId={parentMenuForAdd} />
        <EditProgramDialog open={showEditModal} menu={editingMenu} onOpenChange={setShowEditModal} menus={menus} />
      </div>
    </>
  )
}