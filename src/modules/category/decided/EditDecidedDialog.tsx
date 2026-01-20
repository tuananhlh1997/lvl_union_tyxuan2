import React, { useState, useEffect, useRef } from 'react'
import { type Decided } from './api'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from '@/components/ui/dialog'
import { useToast } from '@/components/ui/use-toast'
import { useUpdateDecided } from './hooks'
import { useLanguage } from '@/shared/i18n/useLanguage'
import { useAuthStore } from '@/modules/auth/authstore'

interface EditDecidedDialogProps {
  open: boolean
  data: Decided | null
  onOpenChange: (open: boolean) => void
  onSuccess: () => void
}

export default function EditDecidedDialog({ open, data, onOpenChange, onSuccess }: EditDecidedDialogProps) {
  const { t } = useLanguage()
  const { toast } = useToast()
  const updateMutation = useUpdateDecided()
  const user = useAuthStore((s) => s.user)
  const [formData, setFormData] = useState({ decided_Serial_Key: '', decided_Name: '', remark: '' })
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({})
  const decidedNameInputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (data && open) {
      setFormData({
        decided_Serial_Key: data.decided_Serial_Key,
        decided_Name: data.decided_Name,
        remark: data.remark || '',
      })
      setFieldErrors({})
      updateMutation.reset()
      setTimeout(() => decidedNameInputRef.current?.focus(), 0)
    }
  }, [data, open])

  const validateForm = () => {
    const errors: Record<string, string> = {}
    if (!formData.decided_Name.trim()) errors.decided_Name = t.decided.nameRequired
    setFieldErrors(errors)
    return Object.keys(errors).length === 0
  }

  const handleSubmit = async () => {
    if (!validateForm() || !data) return
    try {
      await updateMutation.mutateAsync({
        decided_Serial_Key: data.decided_Serial_Key,
        data: {
          decided_Serial_Key: formData.decided_Serial_Key,
          decided_Name: formData.decided_Name,
          remark: formData.remark || null,
        },
      })
      toast({
        title: t.decided.success,
        description: t.decided.updateSuccess,
        variant: 'success',
      })
      onOpenChange(false)
      onSuccess()
    } catch (err) {
      const errorMsg = language === 'vi' ? (err?.response?.data?.messageVi || err?.response?.data?.message) : (err?.response?.data?.message || err?.response?.data?.messageVi) || t.decided.editFailed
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
          <DialogTitle className="text-base font-bold">{t.decided.edit} {t.decided.title}</DialogTitle>
          <DialogDescription className="sr-only">Sửa quyết định</DialogDescription>
        </DialogHeader>

        <div className="space-y-2">
          <div>
            <label className="text-xs font-medium block mb-1 text-gray-700">{t.decided.code}</label>
            <input
              type="text"
              value={formData.decided_Serial_Key}
              disabled
              className="w-full px-2 py-1.5 border rounded text-xs bg-gray-100 text-gray-500 border-gray-300 cursor-not-allowed"
            />
          </div>
          <div>
            <label className="text-xs font-medium block mb-1 text-gray-700">{t.decided.name}<span className="text-red-500">*</span></label>
            <input
              ref={decidedNameInputRef}
              type="text"
              placeholder="Tên quyết định"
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
              placeholder="Ghi chú"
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
            Hủy
          </Button>
          <Button size="sm" onClick={handleSubmit} disabled={updateMutation.isPending} className="!bg-blue-600 hover:!bg-blue-700 !text-white !h-8 !text-xs">
            {updateMutation.isPending ? t.decided.updating : t.decided.update}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
