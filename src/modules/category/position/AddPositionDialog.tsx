import { useState, useRef, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, VisuallyHidden, DialogTitle } from '@/components/ui/dialog'
import { useToast } from '@/components/ui/use-toast'
import { useCreatePosition } from './hooks'
import { useLanguage } from '@/shared/i18n/useLanguage'
import { useAuthStore } from '@/modules/auth/authStore'
import { type Position } from './api'

interface AddPositionDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onSuccess: (newItem: Position) => void
}

export default function AddPositionDialog({ open, onOpenChange, onSuccess }: AddPositionDialogProps) {
  const { t } = useLanguage()
  const { toast } = useToast()
  const createMutation = useCreatePosition()
  const user = useAuthStore((s) => s.user)
  const [formData, setFormData] = useState({ position_ID: '', position_Name: '', remark: '' })
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({})
  const positionIdInputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (open) {
      setFormData({ position_ID: '', position_Name: '', remark: '' })
      setFieldErrors({})
      createMutation.reset()
      setTimeout(() => positionIdInputRef.current?.focus(), 0)
    }
  }, [open])

  const validateForm = () => {
    const errors: Record<string, string> = {}
    if (!formData.position_ID.trim()) errors.position_ID = t.position.codeRequired
    if (!formData.position_Name.trim()) errors.position_Name = t.position.nameRequired
    setFieldErrors(errors)
    return Object.keys(errors).length === 0
  }

  const handleSubmit = async () => {
    if (!validateForm()) return
    try {
      const newItem = {
        position_ID: formData.position_ID,
        position_Name: formData.position_Name,
        remark: formData.remark,
        user_serial_Key: user?.user_ID || '',
      }
      await createMutation.mutateAsync(newItem)

      toast({ title: t.position.success, description: t.position.addSuccess, variant: 'success' })
      onOpenChange(false)
      onSuccess({
        ...newItem,
        modified_Date: new Date().toISOString(),
      })
    } catch (err) {
      const errorMsg = (err as any)?.response?.data?.messageVi || (err as any)?.response?.data?.message || t.position.addFailed
      if (errorMsg) {
        toast({ title: t.position.error, description: errorMsg, variant: 'destructive' })
      }
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[400px] p-0 gap-0 border-0 shadow-lg rounded-lg overflow-hidden" aria-describedby={undefined}>
        <VisuallyHidden><DialogTitle>{t.position.add} {t.position.title}</DialogTitle></VisuallyHidden>

        <div className="flex items-center justify-between px-4 py-2.5 bg-blue-600">
          <span className="text-sm font-medium text-white">{t.position.add} {t.position.title}</span>
          <button onClick={() => onOpenChange(false)} className="text-white/80 hover:text-white text-lg leading-none">&times;</button>
        </div>

        <div className="p-3 space-y-2.5">
          <div>
            <label className="text-xs text-gray-600 mb-1 block">{t.position.code}<span className="text-red-500">*</span></label>
            <input
              ref={positionIdInputRef}
              type="text"
              placeholder={t.position.code}
              value={formData.position_ID}
              onChange={(e) => {
                setFormData({ ...formData, position_ID: e.target.value })
                if (fieldErrors.position_ID) setFieldErrors({ ...fieldErrors, position_ID: '' })
              }}
              className={`w-full px-2.5 py-1.5 text-sm border rounded focus:outline-none focus:ring-1 ${fieldErrors.position_ID ? 'border-red-300 focus:ring-red-200 bg-red-50' : 'border-gray-300 focus:ring-blue-300 focus:border-blue-400'
                }`}
            />
            {fieldErrors.position_ID && <p className="text-red-500 text-[10px] mt-0.5">{fieldErrors.position_ID}</p>}
          </div>

          <div>
            <label className="text-xs text-gray-600 mb-1 block">{t.position.name}<span className="text-red-500">*</span></label>
            <input
              type="text"
              placeholder={t.position.name}
              value={formData.position_Name}
              onChange={(e) => {
                setFormData({ ...formData, position_Name: e.target.value })
                if (fieldErrors.position_Name) setFieldErrors({ ...fieldErrors, position_Name: '' })
              }}
              className={`w-full px-2.5 py-1.5 text-sm border rounded focus:outline-none focus:ring-1 ${fieldErrors.position_Name ? 'border-red-300 focus:ring-red-200 bg-red-50' : 'border-gray-300 focus:ring-blue-300 focus:border-blue-400'
                }`}
            />
            {fieldErrors.position_Name && <p className="text-red-500 text-[10px] mt-0.5">{fieldErrors.position_Name}</p>}
          </div>

          <div>
            <label className="text-xs text-gray-600 mb-1 block">{t.position.remark}</label>
            <input
              type="text"
              placeholder={t.position.remark}
              value={formData.remark}
              onChange={(e) => setFormData({ ...formData, remark: e.target.value })}
              className="w-full px-2.5 py-1.5 text-sm border border-gray-300 rounded focus:outline-none focus:ring-1 focus:ring-blue-300 focus:border-blue-400"
            />
          </div>
        </div>

        <div className="flex justify-end gap-2 px-3 py-2.5 bg-gray-50 border-t">
          <Button variant="ghost" size="sm" onClick={() => onOpenChange(false)} className="h-7 px-3 text-xs">{t.position.cancel}</Button>
          <Button size="sm" onClick={handleSubmit} disabled={createMutation.isPending} className="h-7 px-3 text-xs !bg-blue-600 hover:!bg-blue-700 !text-white">
            {createMutation.isPending ? t.position.adding : t.position.add}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}
