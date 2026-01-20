import React, { useState, useRef, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog'
import { useToast } from '@/components/ui/use-toast'
import { useCreateReligion, useReligions } from './hooks'
import { useLanguage } from '@/shared/i18n/useLanguage'
import { useAuthStore } from '@/modules/auth/authStore'

interface AddReligionDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onSuccess: () => void
}

export default function AddReligionDialog({ open, onOpenChange, onSuccess }: AddReligionDialogProps) {
  const { language, t } = useLanguage()
  const { toast } = useToast()
  const createReligionMutation = useCreateReligion()
  const { data: religions = [] } = useReligions()
  const user = useAuthStore((s) => s.user)
  const [formData, setFormData] = useState({ religion_Serial_Key: '', religion_Name: '', isActive: true })
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({})
  const religionIdInputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (open) {
      const maxKey = religions.reduce((max, r) => {
        const num = parseInt(r.religion_Serial_Key.trim())
        return isNaN(num) ? max : Math.max(max, num)
      }, 0)
      setFormData({ religion_Serial_Key: String(maxKey + 1), religion_Name: '', isActive: true })
      setFieldErrors({})
      createReligionMutation.reset()
      setTimeout(() => religionIdInputRef.current?.focus(), 0)
    }
  }, [open, religions])

  const validateForm = () => {
    const errors: Record<string, string> = {}
    if (!formData.religion_Serial_Key.trim()) errors.religion_Serial_Key = t.religion.codeRequired
    if (!formData.religion_Name.trim()) errors.religion_Name = t.religion.nameRequired
    setFieldErrors(errors)
    return Object.keys(errors).length === 0
  }

  const handleSubmit = async () => {
    if (!validateForm()) return
    try {
      await createReligionMutation.mutateAsync({
        religion_Serial_Key: formData.religion_Serial_Key,
        religion_Name: formData.religion_Name,
        isActive: formData.isActive,
        user_Serial_Key: user?.user_ID || '',
      })
      toast({
        title: t.religion.success,
        description: t.religion.addSuccess,
        variant: 'success',
      })
      onOpenChange(false)
      onSuccess()
    } catch (err) {
      const errorMsg = language === 'vi' ? (err?.response?.data?.messageVi || err?.response?.data?.message) : (err?.response?.data?.message || err?.response?.data?.messageVi) || t.religion.addFailed
      toast({
        title: t.religion.error,
        description: errorMsg,
        variant: 'destructive',
      })
    }
  }

  return (
    <Dialog open={open}>
      <DialogContent className="sm:max-w-sm p-3" onEscapeKeyDown={() => onOpenChange(false)}>
        <DialogHeader className="pb-1">
          <DialogTitle className="text-base font-bold">{t.religion.add} {t.religion.title}</DialogTitle>
          <DialogDescription className="sr-only">Add new religion</DialogDescription>
        </DialogHeader>

        <div className="space-y-2">
          <div>
            <label className="text-xs font-medium block mb-1 text-gray-700">{t.religion.code} <span className="text-red-500">*</span></label>
            <input
              ref={religionIdInputRef}
              type="text"
              placeholder={t.religion.code}
              value={formData.religion_Serial_Key}
              disabled
              className="w-full px-2 py-1.5 border rounded text-xs bg-gray-100 text-gray-500 border-gray-300 cursor-not-allowed"
            />
          </div>
          <div>
            <label className="text-xs font-medium block mb-1 text-gray-700">{t.religion.name} <span className="text-red-500">*</span></label>
            <input
              type="text"
              placeholder={t.religion.name}
              value={formData.religion_Name}
              onChange={(e) => {
                setFormData({ ...formData, religion_Name: e.target.value })
                if (fieldErrors.religion_Name) setFieldErrors({ ...fieldErrors, religion_Name: '' })
              }}
              className={`w-full px-2 py-1.5 border rounded text-xs focus:outline-none focus:ring-1 ${
                fieldErrors.religion_Name 
                  ? 'border-red-500 focus:ring-red-500' 
                  : 'border-gray-300 focus:ring-gray-400'
              }`}
            />
            {fieldErrors.religion_Name && <p className="text-red-500 text-xs mt-0.5">{fieldErrors.religion_Name}</p>}
          </div>
          <div className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={formData.isActive}
              onChange={(e) => setFormData({ ...formData, isActive: e.target.checked })}
              className="rounded"
            />
            <label className="text-xs text-gray-700">{t.religion.active}</label>
          </div>
        </div>
        <DialogFooter className="gap-2 pt-2">
          <Button variant="outline" size="sm" onClick={(e) => {
            e.stopPropagation()
            onOpenChange(false)
          }} className="!h-8 !text-xs">
            {t.religion.cancel}
          </Button>
          <Button size="sm" onClick={handleSubmit} disabled={createReligionMutation.isPending} className="!bg-blue-600 hover:!bg-blue-700 !text-white !h-8 !text-xs">
            {createReligionMutation.isPending ? t.religion.adding : t.religion.add}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
