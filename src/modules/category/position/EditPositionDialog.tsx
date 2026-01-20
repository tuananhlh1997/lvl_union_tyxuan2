import React, { useState, useEffect, useRef } from 'react'
import { type Position } from './api'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from '@/components/ui/dialog'
import { useToast } from '@/components/ui/use-toast'
import { useUpdatePosition } from './hooks'
import { useLanguage } from '@/shared/i18n/useLanguage'
import { useAuthStore } from '@/modules/auth/authStore'

interface EditPositionDialogProps {
  open: boolean
  data: Position | null
  onOpenChange: (open: boolean) => void
  onSuccess: () => void
}

export default function EditPositionDialog({ open, data, onOpenChange, onSuccess }: EditPositionDialogProps) {
  const { t } = useLanguage()
  const { toast } = useToast()
  const updatePositionMutation = useUpdatePosition()
  const user = useAuthStore((s) => s.user)
  const [formData, setFormData] = useState({ position_ID: '', position_Name: '', remark: '' })
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({})
  const positionNameInputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (data && open) {
      setFormData({
        position_ID: data.position_ID,
        position_Name: data.position_Name,
        remark: data.remark || '',
      })
      setFieldErrors({})
      updatePositionMutation.reset()
      setTimeout(() => positionNameInputRef.current?.focus(), 0)
    }
  }, [data, open])

  const validateForm = () => {
    const errors: Record<string, string> = {}
    if (!formData.position_Name.trim()) errors.position_Name = t.position.nameRequired
    setFieldErrors(errors)
    return Object.keys(errors).length === 0
  }

  const handleSubmit = async () => {
    if (!validateForm() || !data) return
    try {
      await updatePositionMutation.mutateAsync({
        positionId: data.position_ID,
        data: {
          position_ID: formData.position_ID,
          position_Name: formData.position_Name,
          remark: formData.remark || null,
          user_serial_Key: user?.user_ID || '',
        },
      })
      toast({
        title: t.position.success,
        description: t.position.updateSuccess,
        variant: 'success',
      })
      onOpenChange(false)
      onSuccess()
    } catch (err) {
      const errorMsg = language === 'vi' ? (err?.response?.data?.messageVi || err?.response?.data?.message) : (err?.response?.data?.message || err?.response?.data?.messageVi) || t.position.updateFailed
      toast({
        title: t.position.error,
        description: errorMsg,
        variant: 'destructive',
      })
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-sm p-3">
        <DialogDescription className="sr-only">Edit position dialog</DialogDescription>
        <DialogHeader className="pb-1">
          <DialogTitle className="text-base font-bold">{t.position.edit} {t.position.title}</DialogTitle>
        </DialogHeader>

        <div className="space-y-2">
          <div>
            <label className="text-xs font-medium block mb-1 text-gray-700">{t.position.code}</label>
            <input
              type="text"
              value={formData.position_ID}
              disabled
              className="w-full px-2 py-1.5 border rounded text-xs bg-gray-100 text-gray-500 border-gray-300 cursor-not-allowed"
            />
          </div>
          <div>
            <label className="text-xs font-medium block mb-1 text-gray-700">{t.position.name}<span className="text-red-500">*</span></label>
            <input
              ref={positionNameInputRef}
              type="text"
              placeholder={t.position.name}
              value={formData.position_Name}
              onChange={(e) => {
                setFormData({ ...formData, position_Name: e.target.value })
                if (fieldErrors.position_Name) setFieldErrors({ ...fieldErrors, position_Name: '' })
              }}
              className={`w-full px-2 py-1.5 border rounded text-xs focus:outline-none focus:ring-1 ${
                fieldErrors.position_Name 
                  ? 'border-red-500 focus:ring-red-500' 
                  : 'border-gray-300 focus:ring-gray-400'
              }`}
            />
            {fieldErrors.position_Name && <p className="text-red-500 text-xs mt-0.5">{fieldErrors.position_Name}</p>}
          </div>
          <div>
            <label className="text-xs font-medium block mb-1 text-gray-700">{t.position.remark}</label>
            <input
              type="text"
              placeholder={t.position.remark}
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
            {t.position.cancel}
          </Button>
          <Button size="sm" onClick={handleSubmit} disabled={updatePositionMutation.isPending} className="!bg-blue-600 hover:!bg-blue-700 !text-white !h-8 !text-xs">
            {updatePositionMutation.isPending ? t.position.updating : t.position.update}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
