import React, { useState, useRef, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from '@/components/ui/dialog'
import { useToast } from '@/components/ui/use-toast'
import { useCreateDecided } from './hooks'
import { useLanguage } from '@/shared/i18n/useLanguage'
import { useAuthStore } from '@/modules/auth/authStore'

interface AddDecidedDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onSuccess: () => void
}

export default function AddDecidedDialog({ open, onOpenChange, onSuccess }: AddDecidedDialogProps) {
  const { t } = useLanguage()
  const { toast } = useToast()
  const createMutation = useCreateDecided()
  const user = useAuthStore((s) => s.user)
  const [formData, setFormData] = useState({ decided_Serial_Key: '', decided_Name: '', remark: '' })
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({})
  const decidedKeyInputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (open) {
      setFormData({ decided_Serial_Key: '', decided_Name: '', remark: '' })
      setFieldErrors({})
      createMutation.reset()
      setTimeout(() => decidedKeyInputRef.current?.focus(), 0)
    }
  }, [open])

  const validateForm = () => {
    const errors: Record<string, string> = {}
    if (!formData.decided_Serial_Key.trim()) errors.decided_Serial_Key = t.decided.codeRequired
    if (!formData.decided_Name.trim()) errors.decided_Name = t.decided.nameRequired
    setFieldErrors(errors)
    return Object.keys(errors).length === 0
  }

  const handleSubmit = async () => {
    if (!validateForm()) return
    try {
      await createMutation.mutateAsync({
        decided_Serial_Key: formData.decided_Serial_Key,
        decided_Name: formData.decided_Name,
        remark: formData.remark || null,
      })
      toast({
        title: t.decided.success,
        description: t.decided.addSuccess,
        variant: 'success',
      })
      onOpenChange(false)
      onSuccess()
      setFormData({ decided_Serial_Key: '', decided_Name: '', remark: '' })
      setFieldErrors({})
    } catch (err) {
      const errorMsg = (err?.response?.data?.messageVi || err?.response?.data?.message || t.decided.addFailed)
      toast({
        title: t.decided.error,
        description: errorMsg,
        variant: 'destructive',
      })
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-sm p-3">
        <DialogHeader className="pb-1">
          <DialogTitle className="text-base font-bold">{t.decided.add} {t.decided.title}</DialogTitle>
          <DialogDescription className="sr-only">Thêm quyết định mới</DialogDescription>
        </DialogHeader>

        <div className="space-y-2">
          <div>
            <label className="text-xs font-medium block mb-1 text-gray-700">{t.decided.code} <span className="text-red-500">*</span></label>
            <input
              ref={decidedKeyInputRef}
              type="text"
              placeholder={t.decided.code}
              value={formData.decided_Serial_Key}
              onChange={(e) => {
                setFormData({ ...formData, decided_Serial_Key: e.target.value })
                if (fieldErrors.decided_Serial_Key) setFieldErrors({ ...fieldErrors, decided_Serial_Key: '' })
              }}
              className={`w-full px-2 py-1.5 border rounded text-xs focus:outline-none focus:ring-1 ${
                fieldErrors.decided_Serial_Key 
                  ? 'border-red-500 focus:ring-red-500' 
                  : 'border-gray-300 focus:ring-gray-400'
              }`}
            />
            {fieldErrors.decided_Serial_Key && <p className="text-red-500 text-xs mt-0.5">{fieldErrors.decided_Serial_Key}</p>}
          </div>
          <div>
            <label className="text-xs font-medium block mb-1 text-gray-700">{t.decided.name} <span className="text-red-500">*</span></label>
            <input
              type="text"
              placeholder={t.decided.name}
              value={formData.decided_Name}
              onChange={(e) => {
                setFormData({ ...formData, decided_Name: e.target.value })
                if (fieldErrors.decided_Name) setFieldErrors({ ...fieldErrors, decided_Name: '' })
              }}
              className={`w-full px-2 py-1.5 border rounded text-xs focus:outline-none focus:ring-1 ${
                fieldErrors.decided_Name 
                  ? 'border-red-500 focus:ring-red-500' 
                  : 'border-gray-300 focus:ring-gray-400'
              }`}
            />
            {fieldErrors.decided_Name && <p className="text-red-500 text-xs mt-0.5">{fieldErrors.decided_Name}</p>}
          </div>
          <div>
            <label className="text-xs font-medium block mb-1 text-gray-700">{t.decided.remark}</label>
            <input
              type="text"
              placeholder={t.decided.remark}
              value={formData.remark}
              onChange={(e) => setFormData({ ...formData, remark: e.target.value })}
              className="w-full px-2 py-1.5 border rounded text-xs focus:outline-none focus:ring-1 border-gray-300 focus:ring-gray-400"
            />
          </div>
        </div>
        <DialogFooter className="gap-2 pt-2">
          <Button variant="outline" size="sm" onClick={(e) => {
            e.stopPropagation()
            onOpenChange(false)
          }} className="!h-8 !text-xs">
            {t.decided.cancel}
          </Button>
          <Button size="sm" onClick={handleSubmit} disabled={createMutation.isPending} className="!bg-blue-600 hover:!bg-blue-700 !text-white !h-8 !text-xs">
            {createMutation.isPending ? t.decided.adding : t.decided.add}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
