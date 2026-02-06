import React, { useState, useRef, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, VisuallyHidden, DialogTitle } from '@/components/ui/dialog'
import { useToast } from '@/components/ui/use-toast'
import { useCreateReasonDiscipline } from './hooks'
import { type ReasonDiscipline } from './api'
import { useLanguage } from '@/shared/i18n/useLanguage'

interface AddReasonDisciplineDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onSuccess: (newItem: ReasonDiscipline) => void
  isDark?: boolean
}

export default function AddReasonDisciplineDialog({ open, onOpenChange, onSuccess, isDark = false }: AddReasonDisciplineDialogProps) {
  const { t } = useLanguage()
  const { toast } = useToast()
  const createMutation = useCreateReasonDiscipline()
  const [formData, setFormData] = useState({ reason_ID: '', reason_Name: '', remark: '', order_: 0 })
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({})
  const reasonIdInputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (open) {
      setFormData({ reason_ID: '', reason_Name: '', remark: '', order_: 0 })
      setFieldErrors({})
      createMutation.reset()
      setTimeout(() => reasonIdInputRef.current?.focus(), 0)
    }
  }, [open])

  const validateForm = () => {
    const errors: Record<string, string> = {}
    if (!formData.reason_ID.trim()) errors.reason_ID = t.reasonDiscipline.codeRequired
    if (!formData.reason_Name.trim()) errors.reason_Name = t.reasonDiscipline.nameRequired
    setFieldErrors(errors)
    return Object.keys(errors).length === 0
  }

  const handleSubmit = async () => {
    if (!validateForm()) return
    try {
      const response = await createMutation.mutateAsync({
        reason_ID: formData.reason_ID,
        reason_Name: formData.reason_Name,
        remark: formData.remark || null,
        order_: formData.order_,
      })

      toast({
        title: t.reasonDiscipline.success,
        description: t.reasonDiscipline.addSuccess,
        variant: 'success',
      })

      // Optimistic update
      const newItem: ReasonDiscipline = {
        reason_ID: formData.reason_ID,
        reason_Name: formData.reason_Name,
        remark: formData.remark || null,
        order_: formData.order_,
        user_ID: '', // Temporary
        modified_Date: new Date().toISOString() // Temporary
      }

      onSuccess(newItem)

      onOpenChange(false)
    } catch (err) {
      const errorMsg = (err as any)?.response?.data?.messageVi || t.reasonDiscipline.addFailed
      toast({
        title: t.reasonDiscipline.error,
        description: errorMsg,
        variant: 'destructive',
      })
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-sm p-0 gap-0 border-0 shadow-lg rounded-lg overflow-hidden" aria-describedby={undefined} style={isDark ? { backgroundColor: '#1f2937' } : {}}>
        <VisuallyHidden><DialogTitle>{t.reasonDiscipline.add}</DialogTitle></VisuallyHidden>

        {/* Header - Compact */}
        <div className="flex items-center justify-between px-4 py-2.5 bg-blue-600">
          <span className="text-sm font-medium text-white">{t.reasonDiscipline.title} - {t.reasonDiscipline.add}</span>
          <button onClick={() => onOpenChange(false)} className="text-white/80 hover:text-white text-lg leading-none">&times;</button>
        </div>

        {/* Form - Compact */}
        <div className="p-3 space-y-2.5">
          <div className="grid grid-cols-2 gap-2.5">
            <div>
              <label className="text-xs text-gray-600 mb-1 block">
                {t.reasonDiscipline.reasonID} <span className="text-red-500">*</span>
              </label>
              <input
                ref={reasonIdInputRef}
                type="text"
                placeholder="VD: NN01"
                value={formData.reason_ID}
                onChange={(e) => {
                  setFormData({ ...formData, reason_ID: e.target.value })
                  if (fieldErrors.reason_ID) setFieldErrors({ ...fieldErrors, reason_ID: '' })
                }}
                className={`w-full px-2.5 py-1.5 text-sm border rounded transition-colors focus:outline-none focus:ring-1 ${fieldErrors.reason_ID
                  ? 'border-red-300 focus:ring-red-200 bg-red-50'
                  : 'border-gray-300 focus:ring-blue-300 focus:border-blue-400'
                  }`}
              />
              {fieldErrors.reason_ID && <p className="text-red-500 text-[10px] mt-0.5">{fieldErrors.reason_ID}</p>}
            </div>

            <div>
              <label className="text-xs text-gray-600 mb-1 block">{t.reasonDiscipline.order}</label>
              <input
                type="number"
                placeholder="0"
                value={formData.order_}
                onChange={(e) => setFormData({ ...formData, order_: parseInt(e.target.value) || 0 })}
                className="w-full px-2.5 py-1.5 text-sm border border-gray-300 rounded transition-colors focus:outline-none focus:ring-1 focus:ring-blue-300 focus:border-blue-400"
              />
            </div>
          </div>

          <div>
            <label className="text-xs text-gray-600 mb-1 block">
              {t.reasonDiscipline.reasonName} <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              placeholder="VD: Vi phạm nội quy"
              value={formData.reason_Name}
              onChange={(e) => {
                setFormData({ ...formData, reason_Name: e.target.value })
                if (fieldErrors.reason_Name) setFieldErrors({ ...fieldErrors, reason_Name: '' })
              }}
              className={`w-full px-2.5 py-1.5 text-sm border rounded transition-colors focus:outline-none focus:ring-1 ${fieldErrors.reason_Name
                ? 'border-red-300 focus:ring-red-200 bg-red-50'
                : 'border-gray-300 focus:ring-blue-300 focus:border-blue-400'
                }`}
            />
            {fieldErrors.reason_Name && <p className="text-red-500 text-[10px] mt-0.5">{fieldErrors.reason_Name}</p>}
          </div>

          <div>
            <label className="text-xs text-gray-600 mb-1 block">{t.reasonDiscipline.remark}</label>
            <input
              type="text"
              placeholder="Ghi chú (không bắt buộc)"
              value={formData.remark}
              onChange={(e) => setFormData({ ...formData, remark: e.target.value })}
              className="w-full px-2.5 py-1.5 text-sm border border-gray-300 rounded transition-colors focus:outline-none focus:ring-1 focus:ring-blue-300 focus:border-blue-400"
            />
          </div>
        </div>

        {/* Footer - Compact */}
        <div className="flex justify-end gap-2 px-3 py-2.5 bg-gray-50 border-t">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => onOpenChange(false)}
            className="h-7 px-3 text-xs"
          >
            {t.reasonDiscipline.cancel}
          </Button>
          <Button
            size="sm"
            onClick={handleSubmit}
            disabled={createMutation.isPending}
            className="h-7 px-3 text-xs !bg-blue-600 hover:!bg-blue-700 !text-white"
          >
            {createMutation.isPending ? t.reasonDiscipline.adding : t.reasonDiscipline.add}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}
