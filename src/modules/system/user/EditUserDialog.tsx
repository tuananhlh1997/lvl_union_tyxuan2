import { useState, useEffect } from 'react'
import { type UpdateUserData, type User } from './api'
import { Button } from '@/components/ui/button'
import { Combobox } from '@/components/ui/combobox'
import { useLanguage } from '@/shared/i18n/useLanguage'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog'
import { useToast } from '@/components/ui/use-toast'
import { useUpdateUser, useRoles } from './hooks'

interface EditUserDialogProps {
  open: boolean
  user: User | null
  onOpenChange: (open: boolean) => void
}

export default function EditUserDialog({ open, user, onOpenChange }: EditUserDialogProps) {
  const { t } = useLanguage()
  const { toast } = useToast()
  const { data: roles = [] } = useRoles()
  const updateMutation = useUpdateUser()
  const [isDark, setIsDark] = useState(false)
  const [formData, setFormData] = useState<UpdateUserData>({
    fullName: '',
    is_Admin: false,
    create_User: '',
    roles: '',
  })
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({})

  const getTranslation = (key: string) => {
    const keys = key.split('.')
    let value: any = t
    for (const k of keys) {
      value = value?.[k]
    }
    return value || key
  }

  useEffect(() => {
    const savedTheme = localStorage.getItem('theme')
    if (savedTheme === 'dark') {
      setIsDark(true)
    }
  }, [])

  useEffect(() => {
    if (open && user) {
      setFormData({
        fullName: user.fullName,
        is_Admin: user.is_Admin,
        create_User: '',
        roles: user.roles || '',
      })
      setFieldErrors({})
      updateMutation.reset()
    }
  }, [open, user])

  const validateForm = () => {
    const errors: Record<string, string> = {}
    if (!formData.fullName.trim()) errors.fullName = getTranslation('user.fullName') + ' ' + getTranslation('user.error')
    setFieldErrors(errors)
    return Object.keys(errors).length === 0
  }

  const handleSubmit = async () => {
    if (!validateForm()) return
    try {
      const res = await updateMutation.mutateAsync({
        user_ID: user!.user_ID,
        data: formData,
      })
      toast({
        title: getTranslation('user.error'),
        description: res.data?.messageVi || getTranslation('user.edit'),
        variant: 'success',
      })
      onOpenChange(false)
      setFieldErrors({})
    } catch (err) {
      const errorMsg = (err as any)?.response?.data?.messageVi || (err instanceof Error ? err.message : getTranslation('user.error'))
      toast({
        title: getTranslation('user.error'),
        description: errorMsg,
        variant: 'destructive',
      })
    }
  }

  return (
    <Dialog open={open}>
      <DialogContent className="sm:max-w-sm p-3" onEscapeKeyDown={() => onOpenChange(false)} style={isDark ? { backgroundColor: '#1f2937', borderColor: '#374151' } : {}}>
        <DialogHeader className="pb-1">
          <DialogTitle style={isDark ? { color: '#ffffff' } : {}} className="text-base font-bold transition-colors duration-300">{getTranslation('user.edit')}</DialogTitle>
        </DialogHeader>

        <div className="space-y-2">
          <div>
            <label className={`text-xs font-medium block mb-1 ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>{getTranslation('user.userCode')}</label>
            <input
              type="text"
              disabled
              value={user?.user_ID || ''}
              className={`w-full px-2 py-1.5 border rounded text-xs ${isDark ? 'bg-gray-600 border-gray-600 text-gray-400' : 'bg-gray-100 border-gray-300 text-gray-500'}`}
            />
          </div>
          <div>
            <label className={`text-xs font-medium block mb-1 ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>{getTranslation('user.fullName')} <span className="text-red-500">*</span></label>
            <input
              type="text"
              placeholder={getTranslation('user.fullName')}
              value={formData.fullName}
              onChange={(e) => {
                setFormData({ ...formData, fullName: e.target.value })
                if (fieldErrors.fullName) setFieldErrors({ ...fieldErrors, fullName: '' })
              }}
              className={`w-full px-2 py-1.5 border rounded text-xs focus:outline-none focus:ring-1 ${
                fieldErrors.fullName 
                  ? 'border-red-500 focus:ring-red-500' 
                  : isDark ? 'border-gray-600 bg-gray-700 text-gray-100 focus:ring-gray-500' : 'border-gray-300 focus:ring-gray-400'
              }`}
            />
            {fieldErrors.fullName && <p className="text-red-500 text-xs mt-0.5">{fieldErrors.fullName}</p>}
          </div>
          <div>
            <label className={`text-xs font-medium block mb-1 ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>{getTranslation('user.roles')}</label>
            <Combobox
              options={roles.map((role) => ({ value: role.role_ID, label: role.role_Name }))}
              value={formData.roles}
              onValueChange={(value) => setFormData({ ...formData, roles: value })}
              placeholder={getTranslation('user.roles')}
              isDark={isDark}
              compact={true}
            />
          </div>
          <div className="flex items-center gap-2">
            <input
              type="checkbox"
              id="is_admin"
              checked={formData.is_Admin}
              onChange={(e) => setFormData({ ...formData, is_Admin: e.target.checked })}
              className={`w-4 h-4 rounded ${isDark ? 'bg-gray-700 border-gray-500' : 'bg-white border-gray-300'} border`}
            />
            <label htmlFor="is_admin" className={`text-xs font-medium ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
              {getTranslation('user.isAdmin')}
            </label>
          </div>
        </div>
        <DialogFooter className="gap-2 pt-2">
          <Button variant="outline" size="sm" onClick={(e) => {
            e.stopPropagation()
            onOpenChange(false)
          }} className="!h-8 !text-xs">
            {getTranslation('user.cancel')}
          </Button>
          <Button size="sm" onClick={handleSubmit} disabled={updateMutation.isPending} className="!bg-blue-600 hover:!bg-blue-700 !text-white !h-8 !text-xs">
            {updateMutation.isPending ? getTranslation('user.loading') : getTranslation('user.edit')}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
