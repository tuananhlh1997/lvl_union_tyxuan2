import React, { useState, useEffect, useRef } from 'react'
import { type ReasonDiscipline } from './api'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, VisuallyHidden, DialogTitle } from '@/components/ui/dialog'
import { useToast } from '@/components/ui/use-toast'
import { useUpdateReasonDiscipline } from './hooks'
import { useLanguage } from '@/shared/i18n/useLanguage'

interface EditReasonDisciplineDialogProps {
  open: boolean
  reasonDiscipline: ReasonDiscipline | null
  onOpenChange: (open: boolean) => void
  onSuccess: (updatedItem: ReasonDiscipline) => void
  isDark?: boolean
}

export default function EditReasonDisciplineDialog({ open, reasonDiscipline, onOpenChange, onSuccess, isDark = false }: EditReasonDisciplineDialogProps) {
  const { t } = useLanguage()
  const { toast } = useToast()
  const updateMutation = useUpdateReasonDiscipline()
  const [formData, setFormData] = useState({ reason_ID: '', reason_Name: '', remark: '', order_: 0 })
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({})
  const reasonNameInputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (reasonDiscipline && open) {
      setFormData({
        reason_ID: reasonDiscipline.reason_ID,
        reason_Name: reasonDiscipline.reason_Name,
        remark: reasonDiscipline.remark || '',
        order_: reasonDiscipline.order_,
      })
      setFieldErrors({})
      updateMutation.reset()
      setTimeout(() => reasonNameInputRef.current?.focus(), 0)
    }
  }, [reasonDiscipline, open])

  const hasChanges = React.useMemo(() => {
    if (!reasonDiscipline) return false
    return (
      formData.reason_Name !== reasonDiscipline.reason_Name ||
      (formData.remark || '') !== (reasonDiscipline.remark || '') ||
      formData.order_ !== reasonDiscipline.order_
    )
  }, [formData, reasonDiscipline])

  const validateForm = () => {
    const errors: Record<string, string> = {}
    if (!formData.reason_ID.trim()) errors.reason_ID = t.reasonDiscipline.codeRequired
    if (!formData.reason_Name.trim()) errors.reason_Name = t.reasonDiscipline.nameRequired
    setFieldErrors(errors)
    return Object.keys(errors).length === 0
  }

  const handleSubmit = async () => {
    if (!validateForm() || !reasonDiscipline) return
    try {
      const response = await updateMutation.mutateAsync({
        reason_ID: reasonDiscipline.reason_ID,
        data: {
          reason_ID: reasonDiscipline.reason_ID,
          reason_Name: formData.reason_Name,
          remark: formData.remark || null,
          order_: formData.order_,
        },
      })
      toast({
        title: t.reasonDiscipline.success,
        description: t.reasonDiscipline.updateSuccess,
        variant: 'success',
      })

      // Optimistic update object
      const updatedItem: ReasonDiscipline = {
        ...reasonDiscipline,
        reason_Name: formData.reason_Name,
        remark: formData.remark || null,
        order_: formData.order_,
      }

      onSuccess(updatedItem)
      onOpenChange(false)
    } catch (err) {
      const errorMsg = (err as any)?.response?.data?.messageVi || t.reasonDiscipline.updateFailed
      toast({
        title: t.reasonDiscipline.error,
        description: errorMsg,
        variant: 'destructive',
      })
    }
  }

  if (!reasonDiscipline) return null

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-sm p-0 gap-0 border-0 shadow-lg rounded-lg overflow-hidden" aria-describedby={undefined} style={isDark ? { backgroundColor: '#1f2937' } : {}}>
        <VisuallyHidden><DialogTitle>{t.reasonDiscipline.edit}</DialogTitle></VisuallyHidden>

        {/* Header - Compact */}
        <div className="flex items-center justify-between px-4 py-2.5 bg-blue-600">
          <span className="text-sm font-medium text-white">{t.reasonDiscipline.title} - {t.reasonDiscipline.edit}</span>
          <button onClick={() => onOpenChange(false)} className="text-white/80 hover:text-white text-lg leading-none">&times;</button>
        </div>

        {/* Form - Compact */}
        <div className="p-3 space-y-2.5">
          <div className="grid grid-cols-2 gap-2.5">
            <div>
              <label className="text-xs text-gray-600 mb-1 block">
                {t.reasonDiscipline.reasonID}
              </label>
              <input
                type="text"
                placeholder="VD: NN01"
                value={formData.reason_ID}
                disabled
                className="w-full px-2.5 py-1.5 text-sm border rounded bg-gray-100 text-gray-500 cursor-not-allowed border-gray-300"
              />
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
              ref={reasonNameInputRef}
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
            disabled={updateMutation.isPending || !hasChanges}
            className="h-7 px-3 text-xs !bg-blue-600 hover:!bg-blue-700 !text-white"
          >
            {updateMutation.isPending ? t.reasonDiscipline.updating : t.reasonDiscipline.update}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}
