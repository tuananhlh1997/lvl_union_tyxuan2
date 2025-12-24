import React, { useState, type JSX } from 'react'
import { type WebMenu } from './api'
import { Button } from '@/components/ui/button'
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
import { useMenus, useDeleteMenu } from './hooks'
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
  const [showAddModal, setShowAddModal] = useState(false)
  const [editingMenu, setEditingMenu] = useState<WebMenu | null>(null)
  const [showEditModal, setShowEditModal] = useState(false)
  const [deleteConfirmMenuId, setDeleteConfirmMenuId] = useState<string | null>(null)
  const [searchTerm, setSearchTerm] = useState('')

  const handleDelete = (menuId: string) => {
    const hasChildren = menus.some(m => m.parent_ID === menuId)
    if (hasChildren) {
      toast({
        title: 'Lỗi',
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
        title: 'Thành công',
        description: 'Xóa chương trình thành công',
        variant: 'success',
      })
    } catch (err) {
      const errorMsg = (err as any)?.response?.data?.messageVi || (err instanceof Error ? err.message : 'Xóa chương trình thất bại')
      toast({
        title: 'Lỗi',
        description: errorMsg,
        variant: 'destructive',
      })
    } finally {
      setDeleteConfirmMenuId(null)
    }
  }

  const filteredMenus = menus.filter(menu =>
    menu.menu_ID.toLowerCase().includes(searchTerm.toLowerCase()) ||
    menu.menu_Name.toLowerCase().includes(searchTerm.toLowerCase())
  )

  const renderMenuRow = (menu: WebMenu) => {
    const hasChildren = menu.menu_Level === 1 && menus.some(m => m.parent_ID === menu.menu_ID)
    return (
      <TableRow key={menu.menu_ID} className={hasChildren ? 'bg-red-100' : ''}>
        <TableCell className={`px-2 py-1.5 border-r border-gray-200 ${hasChildren ? 'font-bold text-red-700' : ''}`}>{menu.menu_ID}</TableCell>
        <TableCell className={`px-2 py-1.5 border-r border-gray-200 ${hasChildren ? 'font-bold text-red-700' : ''}`}>{menu.menu_Name}</TableCell>
        <TableCell className={`px-2 py-1.5 border-r border-gray-200 ${hasChildren ? 'font-bold text-red-700' : ''}`}>{menu.menu_Name_EN}</TableCell>
        <TableCell className={`px-2 py-1.5 border-r border-gray-200 text-center ${hasChildren ? 'font-bold text-red-700' : ''}`}>{menu.menu_Level}</TableCell>
        <TableCell className={`px-2 py-1.5 border-r border-gray-200 ${hasChildren ? 'font-bold' : ''}`}>
          <span className={`px-1.5 py-0.5 rounded text-xs font-semibold ${menu.is_Active ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
            {menu.is_Active ? 'Hoạt động' : 'Không hoạt động'}
          </span>
        </TableCell>
        <TableCell className={`px-2 py-1.5 border-r border-gray-200 ${hasChildren ? 'font-bold text-red-700' : ''}`}>{menu.path || '-'}</TableCell>
        <TableCell className={`px-2 py-1.5 border-r border-gray-200 text-gray-600 ${hasChildren ? 'font-bold text-red-700' : ''}`}>{menu.icon ? getIconComponent(menu.icon) : '-'}</TableCell>
        <TableCell className="px-2 py-1.5 flex gap-1">
          <button
            className="px-2 py-1 text-xs font-medium bg-blue-50 text-blue-600 border border-blue-200 rounded hover:bg-blue-100 transition-colors"
            onClick={() => {
              setEditingMenu(menu)
              setShowEditModal(true)
            }}
          >
            Sửa
          </button>
          <button
            className="px-2 py-1 text-xs font-medium bg-red-50 text-red-600 border border-red-200 rounded hover:bg-red-100 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            onClick={() => handleDelete(menu.menu_ID)}
            disabled={deleteMenuMutation.isPending || (menu.menu_Level === 1 && menus.some(m => m.parent_ID === menu.menu_ID))}
            title={menu.menu_Level === 1 && menus.some(m => m.parent_ID === menu.menu_ID) ? 'Không thể xóa menu cha khi còn menu con' : ''}
          >
            {deleteMenuMutation.isPending ? 'Xóa...' : 'Xóa'}
          </button>
        </TableCell>
      </TableRow>
    )
  }

  const renderMenusWithChildren = (parentId: string | null): JSX.Element[] => {
    const children = filteredMenus.filter(m => m.parent_ID === parentId).sort((a, b) => a.sort_Order - b.sort_Order)
    return children.flatMap((menu) => [
      renderMenuRow(menu),
      ...renderMenusWithChildren(menu.menu_ID),
    ])
  }

  return (
    <>
      {deleteConfirmMenuId && (
        <>
          <div className="fixed inset-0 bg-black/50 z-40" />
          <div className="fixed inset-0 flex items-center justify-center z-50">
            <div className="bg-white rounded-lg shadow-lg p-6 max-w-sm">
              <h2 className="text-lg font-bold mb-4">Xác nhận xóa</h2>
              <p className="text-sm text-gray-700 mb-6">Bạn có chắc chắn muốn xóa chương trình <strong>{menus.find(m => m.menu_ID === deleteConfirmMenuId)?.menu_Name}</strong>?</p>
              <div className="flex gap-2 justify-end">
                <Button variant="outline" size="sm" onClick={() => setDeleteConfirmMenuId(null)} disabled={deleteMenuMutation.isPending}>
                  Hủy
                </Button>
                <Button size="sm" variant="destructive" onClick={confirmDelete} disabled={deleteMenuMutation.isPending}>
                  {deleteMenuMutation.isPending ? 'Đang xóa...' : 'Xóa'}
                </Button>
              </div>
            </div>
          </div>
        </>
      )}
      <div className="flex flex-col h-full bg-white" style={{ paddingTop: '0.3rem', paddingBottom: '1.5rem' }}>
        <div className="flex justify-between items-center mb-2 pb-2">
          <input
            type="text"
            placeholder="Tìm kiếm..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-64 px-3 py-2 border border-gray-300 rounded text-sm focus:outline-none focus:ring-1 focus:ring-gray-400"
          />
          <Button onClick={() => setShowAddModal(true)} size="sm" className="!bg-blue-600 hover:!bg-blue-700 !text-white">
            Thêm Chương Trình
          </Button>
        </div>

        {isLoading ? (
          <div className="text-center py-8">Đang tải...</div>
        ) : (
          <div className="bg-white rounded-lg shadow flex-1 overflow-hidden flex flex-col">
            <div className="overflow-auto flex-1">
              <Table className="text-xs">
                <TableHeader className="sticky top-0 bg-white z-10 border-t border-b border-gray-200">
                  <TableRow>
                    <TableHead className="bg-white border-r border-gray-200 text-black font-bold px-2 py-1.5">Mã Chương Trình</TableHead>
                    <TableHead className="bg-white border-r border-gray-200 text-black font-bold px-2 py-1.5">Tên Chương Trình</TableHead>
                    <TableHead className="bg-white border-r border-gray-200 text-black font-bold px-2 py-1.5">Tên EN</TableHead>
                    <TableHead className="bg-white border-r border-gray-200 text-black font-bold px-2 py-1.5">Cấp Độ</TableHead>
                    <TableHead className="bg-white border-r border-gray-200 text-black font-bold px-2 py-1.5">Trạng Thái</TableHead>
                    <TableHead className="bg-white border-r border-gray-200 text-black font-bold px-2 py-1.5">Đường Dẫn</TableHead>
                    <TableHead className="bg-white border-r border-gray-200 text-black font-bold px-2 py-1.5">Icon</TableHead>
                    <TableHead className="bg-white text-black font-bold px-2 py-1.5">Hành Động</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {renderMenusWithChildren(null)}
                </TableBody>
              </Table>
            </div>
          </div>
        )}

        <AddProgramDialog open={showAddModal} onOpenChange={setShowAddModal} menus={menus} />
        <EditProgramDialog open={showEditModal} menu={editingMenu} onOpenChange={setShowEditModal} menus={menus} />
      </div>
    </>
  )
}
