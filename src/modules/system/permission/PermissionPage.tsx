import { useState, useEffect } from 'react'
import { type MenuPermission } from './api'
import { Button } from '@/components/ui/button'
import { Download, Plus } from 'lucide-react'
import { Combobox } from '@/components/ui/combobox'
import { useToast } from '@/components/ui/use-toast'
import { useLanguage } from '@/shared/i18n/useLanguage'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { useSessionStorage } from '@/shared/useSessionStorage'
import { useRoles } from '../user/hooks'
import { useRolePermissions, useMenus, useSetRolePermissions, useDeleteRolePermission, useSetSingleRolePermission, useCurrentUserPermissions } from './hooks'

export default function PermissionPage() {
  const { toast } = useToast()
  const { t } = useLanguage()
  const { data: roles = [] } = useRoles()
  const { data: allMenus = [] } = useMenus()
  const { data: userPermissions } = useCurrentUserPermissions('HT-PQ')
  const [selectedRole, setSelectedRole] = useState('')
  const { data: permissions = [], isLoading, refetch } = useRolePermissions(selectedRole)
  const setPermissionsMutation = useSetRolePermissions()
  const setSinglePermissionMutation = useSetSingleRolePermission()
  const deletePermissionMutation = useDeleteRolePermission()
  const [localPermissions, setLocalPermissions] = useState<MenuPermission[]>([])
  const [selectedMenusToAdd, setSelectedMenusToAdd] = useState<string[]>([])
  const [deleteConfirmMenuId, setDeleteConfirmMenuId] = useState<string | null>(null)
  const [selectedMenusToDelete, setSelectedMenusToDelete] = useState<string[]>([])
  const [searchTerm, setSearchTerm] = useSessionStorage('permission_searchTerm', '')

  const canAdd = userPermissions?.can_Add ?? false
  const canEdit = userPermissions?.can_Edit ?? false
  const canDelete = userPermissions?.can_Delete ?? false

  const handleRoleChange = (roleId: string) => {
    setSelectedRole(roleId)
    setLocalPermissions([])
  }

  const handlePermissionChange = (menuId: string, permission: string, checked: boolean) => {
    setLocalPermissions(localPermissions.map((p) => 
      p.menu_ID === menuId ? { ...p, [permission]: checked } : p
    ))
  }

  const handleSave = async () => {
    if (!selectedRole) return
    try {
      await setPermissionsMutation.mutateAsync({
        roleId: selectedRole,
        permissions: localPermissions,
      })
      toast({
        title: t.permission.success,
        description: t.permission.saveSuccess,
        variant: 'success',
      })
    } catch (err) {
      const errorMsg = (err as any)?.response?.data?.messageVi || (err instanceof Error ? err.message : t.permission.saveFailed)
      toast({
        title: t.permission.error,
        description: errorMsg,
        variant: 'destructive',
      })
    }
  }

  const handleAddPermissions = async () => {
    if (selectedMenusToAdd.length === 0) return
    const selectedRoleName = roles.find(r => r.role_ID === selectedRole)?.role_Name
    const isAdmin = selectedRoleName === 'Quản trị viên'
    
    const newPermissions = selectedMenusToAdd
      .filter(menuId => !localPermissions.find(p => p.menu_ID === menuId))
      .map(menuId => {
        const menu = allMenus.find(m => m.menu_ID === menuId)
        return {
          menu_ID: menu!.menu_ID,
          menu_Name: menu!.menu_Name,
          can_View: true,
          can_Add: isAdmin,
          can_Edit: isAdmin,
          can_Delete: isAdmin,
          can_Report: isAdmin,
          can_Export: isAdmin,
        }
      })
    
    try {
      await Promise.all(newPermissions.map(p => 
        setSinglePermissionMutation.mutateAsync({
          menu_ID: p.menu_ID,
          role_ID: selectedRole,
          can_View: p.can_View,
          can_Add: p.can_Add,
          can_Edit: p.can_Edit,
          can_Delete: p.can_Delete,
          can_Report: p.can_Report,
          can_Export: p.can_Export,
        })
      ))
      setLocalPermissions([...localPermissions, ...newPermissions])
      setSelectedMenusToAdd([])
      toast({
        title: t.permission.success,
        description: `${t.permission.addSuccess} ${newPermissions.length}`,
        variant: 'success',
      })
    } catch (err) {
      const errorMsg = (err as any)?.response?.data?.messageVi || (err instanceof Error ? err.message : t.permission.addFailed)
      toast({
        title: t.permission.error,
        description: errorMsg,
        variant: 'destructive',
      })
    }
  }

  const handleDeletePermission = (menuId: string) => {
    setDeleteConfirmMenuId(menuId)
  }

  const confirmDeletePermission = async () => {
    if (!deleteConfirmMenuId) return
    try {
      await deletePermissionMutation.mutateAsync({
        menuId: deleteConfirmMenuId,
        roleId: selectedRole,
      })
      toast({
        title: t.permission.success,
        description: t.permission.deleteSuccess,
        variant: 'success',
      })
      setLocalPermissions(localPermissions.filter(p => p.menu_ID !== deleteConfirmMenuId))
      refetch()
    } catch (err) {
      const errorMsg = (err as any)?.response?.data?.messageVi || (err instanceof Error ? err.message : t.permission.deleteFailed)
      toast({
        title: t.permission.error,
        description: errorMsg,
        variant: 'destructive',
      })
    } finally {
      setDeleteConfirmMenuId(null)
    }
  }

  const permissionTypes = [
    { key: 'can_View', label: t.permission.view },
    { key: 'can_Add', label: t.permission.addPermission },
    { key: 'can_Edit', label: t.permission.edit },
    { key: 'can_Delete', label: t.permission.deletePermission },
    { key: 'can_Report', label: t.permission.report },
    { key: 'can_Export', label: t.permission.export },
  ]

  const getAvailableMenus = () => {
    return allMenus.filter(m => !localPermissions.find(p => p.menu_ID === m.menu_ID))
  }

  const handleSelectAll = () => {
    setSelectedMenusToAdd(getAvailableMenus().map(m => m.menu_ID))
  }

  const handleDeselectAll = () => {
    setSelectedMenusToAdd([])
  }

  const handleBulkDeletePermissions = async () => {
    if (selectedMenusToDelete.length === 0) return
    try {
      await Promise.all(selectedMenusToDelete.map(menuId =>
        deletePermissionMutation.mutateAsync({ menuId, roleId: selectedRole })
      ))
      toast({
        title: t.permission.success,
        description: `${t.permission.deleteSuccess} ${selectedMenusToDelete.length}`,
        variant: 'success',
      })
      setLocalPermissions(localPermissions.filter(p => !selectedMenusToDelete.includes(p.menu_ID)))
      setSelectedMenusToDelete([])
      refetch()
    } catch (err) {
      const errorMsg = (err as any)?.response?.data?.messageVi || (err instanceof Error ? err.message : t.permission.deleteFailed)
      toast({ title: t.permission.error, description: errorMsg, variant: 'destructive' })
    }
  }

  const handleSelectAllDelete = () => {
    setSelectedMenusToDelete(localPermissions.map(p => p.menu_ID))
  }

  const handleDeselectAllDelete = () => {
    setSelectedMenusToDelete([])
  }

  if (selectedRole && permissions.length > 0 && localPermissions.length === 0) {
    setLocalPermissions(permissions)
  }

  return (
    <>
      {deleteConfirmMenuId && (
        <>
          <div className="fixed inset-0 bg-black/50 z-40" />
          <div className="fixed inset-0 flex items-center justify-center z-50">
            <div className="rounded-lg shadow-lg p-6 max-w-sm bg-white">
              <h2 className="text-lg font-bold mb-4">{t.permission.confirmDelete}</h2>
              <p className="text-sm mb-6 text-gray-700">{t.permission.deleteMessage} <strong>{localPermissions.find(p => p.menu_ID === deleteConfirmMenuId)?.menu_Name}</strong>?</p>
              <div className="flex gap-2 justify-end">
                <Button variant="outline" size="sm" onClick={() => setDeleteConfirmMenuId(null)} disabled={deletePermissionMutation.isPending} className="!px-3 !py-1.5 !h-8 !text-xs">
                  {t.permission.cancel}
                </Button>
                <Button size="sm" variant="destructive" onClick={confirmDeletePermission} disabled={deletePermissionMutation.isPending} className="!px-3 !py-1.5 !h-8 !text-xs">
                  {deletePermissionMutation.isPending ? t.permission.deleting : t.permission.delete}
                </Button>
              </div>
            </div>
          </div>
        </>
      )}
      <div className="flex flex-col h-full bg-white">
        <div className="flex gap-2 items-end flex-shrink-0 px-2 py-1">
          <div className="w-64">
            <Combobox
              options={roles.map((role) => ({ value: role.role_ID, label: role.role_Name }))}
              value={selectedRole}
              onValueChange={handleRoleChange}
              placeholder={t.permission.selectRole}
              compact
            />
          </div>
        </div>
        {selectedRole && (
          <div className="grid grid-cols-4 gap-2 flex-1 min-h-0 px-2 pb-2">
            <div className="col-span-1 flex flex-col border rounded min-h-0 border-gray-200 bg-white">
              <div className="p-2 border-b flex-shrink-0 flex items-center justify-between border-gray-200 bg-gray-50">
                <label className="text-xs font-medium text-gray-700">{t.permission.selectMenu}</label>
                {getAvailableMenus().length > 0 && (
                  <div className="flex gap-1">
                    <button onClick={handleSelectAll} className="text-sm font-bold text-blue-600 hover:text-blue-700" title="Chọn tất cả">✓</button>
                    <button onClick={handleDeselectAll} className="text-sm font-bold text-gray-600 hover:text-gray-700" title="Bỏ chọn">✕</button>
                  </div>
                )}
              </div>
              <div className="overflow-y-auto flex-1 p-1 space-y-3 min-h-0 bg-white">
                {getAvailableMenus().map(m => (
                  <div key={m.menu_ID} className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={selectedMenusToAdd.includes(m.menu_ID)}
                      onChange={(e) => {
                        if (e.target.checked) {
                          setSelectedMenusToAdd([...selectedMenusToAdd, m.menu_ID])
                        } else {
                          setSelectedMenusToAdd(selectedMenusToAdd.filter(id => id !== m.menu_ID))
                        }
                      }}
                      className="w-4 h-4 rounded border-gray-300 text-blue-600 focus:outline-none"
                    />
                    <label className="text-xs text-gray-700">{m.menu_Name}</label>
                  </div>
                ))}
              </div>
              <div className="p-1 border-t flex-shrink-0 border-gray-300">
                <Button size="sm" onClick={handleAddPermissions} disabled={selectedMenusToAdd.length === 0 || !canAdd} className="w-full !px-2 !py-1 !h-7 !text-xs">
                  {t.permission.add} ({selectedMenusToAdd.length})
                </Button>
              </div>
            </div>
            <div className="col-span-3 flex flex-col border rounded min-h-0 border-gray-200 bg-white">
              {localPermissions.length > 0 && (
                <div className="p-1 border-b flex-shrink-0 flex gap-1 items-center border-gray-200">
                  <Button size="sm" onClick={handleBulkDeletePermissions} disabled={selectedMenusToDelete.length === 0 || !canDelete} className="!bg-red-600 hover:!bg-red-700 !text-white !px-2 !py-1 !h-7 !text-xs">
                    {t.permission.delete} ({selectedMenusToDelete.length})
                  </Button>
                  <button onClick={handleSelectAllDelete} className="text-sm font-bold px-2 text-red-600 hover:text-red-700" title="Chọn tất cả">✓</button>
                  <button onClick={handleDeselectAllDelete} className="text-sm font-bold px-2 text-gray-600 hover:text-gray-700" title="Bỏ chọn">✕</button>
                  <div className="flex-1"></div>
                  <Button onClick={handleSave} disabled={setPermissionsMutation.isPending || !canEdit} className="!bg-blue-600 hover:!bg-blue-700 !text-white !px-2 !py-1 !h-7 !text-xs">
                    {setPermissionsMutation.isPending ? t.permission.saving : t.permission.save}
                  </Button>
                </div>
              )}
              <div className="flex-1 overflow-auto min-h-0 bg-white">
                {isLoading ? (
                  <div className="flex items-center justify-center h-full text-gray-500">
                    <div className="text-center">
                      <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
                      <p>{t.permission.loading}</p>
                    </div>
                  </div>
                ) : (
                  <Table className="text-xs whitespace-nowrap">
                    <TableHeader className="sticky top-0 z-10 bg-white">
                      <TableRow className="border-gray-200">
                        <TableHead className="border-r font-bold px-2 py-1 text-xs bg-white border-gray-200 text-black">{t.permission.menu}</TableHead>
                        {permissionTypes.map((type) => (
                          <TableHead key={type.key} className="border-r font-bold px-2 py-1 text-center text-xs bg-white border-gray-200 text-black">{type.label}</TableHead>
                        ))}
                        <TableHead className="border-r font-bold px-2 py-1 text-xs bg-white border-gray-200 text-black">{t.permission.actions}</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {localPermissions.map((perm) => (
                        <TableRow key={perm.menu_ID}>
                          <TableCell className="px-2 py-1.5 border-r border-gray-200">{perm.menu_Name}</TableCell>
                          {permissionTypes.map((type) => (
                            <TableCell key={type.key} className="px-2 py-1.5 border-r text-center border-gray-200">
                              <input
                                type="checkbox"
                                checked={perm[type.key as keyof MenuPermission] as boolean}
                                onChange={(e) => handlePermissionChange(perm.menu_ID, type.key, e.target.checked)}
                                className="w-4 h-4 rounded border-gray-300 text-blue-600 focus:outline-none"
                              />
                            </TableCell>
                          ))}
                          <TableCell className="px-2 py-1.5 border-r border-gray-200">
                            <input
                              type="checkbox"
                              checked={selectedMenusToDelete.includes(perm.menu_ID)}
                              onChange={(e) => {
                                if (e.target.checked) {
                                  setSelectedMenusToDelete([...selectedMenusToDelete, perm.menu_ID])
                                } else {
                                  setSelectedMenusToDelete(selectedMenusToDelete.filter(id => id !== perm.menu_ID))
                                }
                              }}
                              className="w-4 h-4 rounded border-gray-300 text-red-600 focus:outline-none"
                            />
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </>
  )
}
