import { useState, useEffect, useRef } from 'react'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, VisuallyHidden, DialogTitle } from '@/components/ui/dialog'
import { useToast } from '@/components/ui/use-toast'
import { useCreateFactorInjury } from './factorInjuryHooks'
import { useAuthStore } from '@/modules/auth/authStore'
import { useLanguage } from '@/shared/i18n/useLanguage'
import { type FactorInjury } from './factorInjuryApi'

interface AddFactorInjuryDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onSuccess: (newItem: FactorInjury) => void
}

export default function AddFactorInjuryDialog({ open, onOpenChange, onSuccess }: AddFactorInjuryDialogProps) {
  const { t } = useLanguage()
  const { toast } = useToast()
  const createMutation = useCreateFactorInjury()
  const user = useAuthStore((s) => s.user)
  const [formData, setFormData] = useState({ factors_Contributing_Injury_ID: '', factors_Contributing_Injury_Name: '', remark: '' })
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({})
  const idInputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (open) {
      setFormData({ factors_Contributing_Injury_ID: '', factors_Contributing_Injury_Name: '', remark: '' })
      setFieldErrors({})
      createMutation.reset()
      setTimeout(() => idInputRef.current?.focus(), 0)
    }
  }, [open])

  const validateForm = () => {
    const errors: Record<string, string> = {}
    if (!formData.factors_Contributing_Injury_ID.trim()) errors.factors_Contributing_Injury_ID = t.causesAccident.codeRequired
    if (!formData.factors_Contributing_Injury_Name.trim()) errors.factors_Contributing_Injury_Name = t.causesAccident.nameRequired
    setFieldErrors(errors)
    return Object.keys(errors).length === 0
  }

  const handleSubmit = async () => {
    if (!validateForm()) return
    try {
      const newItem = { ...formData, user_ID: user?.user_ID || '' }
      await createMutation.mutateAsync(newItem)

      toast({ title: t.causesAccident.success, description: t.causesAccident.addSuccess, variant: 'success' })
      onOpenChange(false)
      onSuccess({
        ...newItem,
        modified_Date: new Date().toISOString()
      })
    } catch (err) {
      const errorMsg = (err as any)?.response?.data?.messageVi || (err as any)?.response?.data?.message || t.causesAccident.addFailed
      if (errorMsg) {
        toast({ title: t.causesAccident.error, description: errorMsg, variant: 'destructive' })
      }
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-sm p-0 gap-0 border-0 shadow-lg rounded-lg overflow-hidden" aria-describedby={undefined}>
        <VisuallyHidden><DialogTitle>{t.causesAccident.add} {t.causesAccident.title}</DialogTitle></VisuallyHidden>

        {/* Header - Compact */}
        <div className="flex items-center justify-between px-4 py-2.5 bg-blue-600">
          <span className="text-sm font-medium text-white">{t.causesAccident.add} {t.causesAccident.title}</span>
          <button onClick={() => onOpenChange(false)} className="text-white/80 hover:text-white text-lg leading-none">&times;</button>
        </div>

        <div className="p-3 space-y-2.5">
          <div className="grid grid-cols-2 gap-2.5">
            <div>
              <label className="text-xs text-gray-600 mb-1 block">{t.causesAccident.code}<span className="text-red-500">*</span></label>
              <input
                ref={idInputRef}
                type="text"
                placeholder="Mã"
                value={formData.factors_Contributing_Injury_ID}
                onChange={(e) => {
                  setFormData({ ...formData, factors_Contributing_Injury_ID: e.target.value });
                  if (fieldErrors.factors_Contributing_Injury_ID) setFieldErrors({ ...fieldErrors, factors_Contributing_Injury_ID: '' })
                }}
                className={`w-full px-2.5 py-1.5 text-sm border rounded focus:outline-none focus:ring-1 ${fieldErrors.factors_Contributing_Injury_ID ? 'border-red-300 focus:ring-red-200 bg-red-50' : 'border-gray-300 focus:ring-blue-300 focus:border-blue-400'
                  }`}
              />
              {fieldErrors.factors_Contributing_Injury_ID && <p className="text-red-500 text-[10px] mt-0.5">{fieldErrors.factors_Contributing_Injury_ID}</p>}
            </div>

            <div>
              <label className="text-xs text-gray-600 mb-1 block">{t.causesAccident.name}<span className="text-red-500">*</span></label>
              <input
                type="text"
                placeholder="Tên yếu tố"
                value={formData.factors_Contributing_Injury_Name}
                onChange={(e) => {
                  setFormData({ ...formData, factors_Contributing_Injury_Name: e.target.value });
                  if (fieldErrors.factors_Contributing_Injury_Name) setFieldErrors({ ...fieldErrors, factors_Contributing_Injury_Name: '' })
                }}
                className={`w-full px-2.5 py-1.5 text-sm border rounded focus:outline-none focus:ring-1 ${fieldErrors.factors_Contributing_Injury_Name ? 'border-red-300 focus:ring-red-200 bg-red-50' : 'border-gray-300 focus:ring-blue-300 focus:border-blue-400'
                  }`}
              />
              {fieldErrors.factors_Contributing_Injury_Name && <p className="text-red-500 text-[10px] mt-0.5">{fieldErrors.factors_Contributing_Injury_Name}</p>}
            </div>
          </div>

          <div>
            <label className="text-xs text-gray-600 mb-1 block">{t.causesAccident.remark}</label>
            <input
              type="text"
              placeholder="Ghi chú"
              value={formData.remark}
              onChange={(e) => setFormData({ ...formData, remark: e.target.value })}
              className="w-full px-2.5 py-1.5 text-sm border border-gray-300 rounded focus:outline-none focus:ring-1 focus:ring-blue-300 focus:border-blue-400"
            />
          </div>
        </div>

        <div className="flex justify-end gap-2 px-3 py-2.5 bg-gray-50 border-t">
          <Button variant="ghost" size="sm" onClick={() => onOpenChange(false)} className="h-7 px-3 text-xs">{t.causesAccident.cancel}</Button>
          <Button size="sm" onClick={handleSubmit} disabled={createMutation.isPending} className="h-7 px-3 text-xs !bg-blue-600 hover:!bg-blue-700 !text-white">
            {createMutation.isPending ? t.causesAccident.adding : t.causesAccident.add}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}
