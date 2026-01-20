import { useState, useEffect } from 'react'
import { type FactorInjury } from './factorInjuryApi'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog'
import { useToast } from '@/components/ui/use-toast'
import { useUpdateFactorInjury } from './factorInjuryHooks'
import { useAuthStore } from '@/modules/auth/authStore'
import { useLanguage } from '@/shared/i18n/useLanguage'

interface EditFactorInjuryDialogProps {
  open: boolean
  data: FactorInjury | null
  onOpenChange: (open: boolean) => void
  onSuccess: () => void
}

export default function EditFactorInjuryDialog({ open, data, onOpenChange, onSuccess }: EditFactorInjuryDialogProps) {
  const { t } = useLanguage()
  const { toast } = useToast()
  const updateMutation = useUpdateFactorInjury()
  const user = useAuthStore((s) => s.user)
  const [formData, setFormData] = useState({ factors_Contributing_Injury_ID: '', factors_Contributing_Injury_Name: '', remark: '' })
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({})

  useEffect(() => {
    if (open && data) {
      setFormData({
        factors_Contributing_Injury_ID: data.factors_Contributing_Injury_ID,
        factors_Contributing_Injury_Name: data.factors_Contributing_Injury_Name,
        remark: data.remark
      })
      setFieldErrors({})
      updateMutation.reset()
    }
  }, [open, data])

  const validateForm = () => {
    const errors: Record<string, string> = {}
    if (!formData.factors_Contributing_Injury_Name) errors.factors_Contributing_Injury_Name = t.causesAccident.nameRequired
    setFieldErrors(errors)
    return Object.keys(errors).length === 0
  }

  const handleSubmit = async () => {
    if (!validateForm()) return
    try {
      await updateMutation.mutateAsync({ id: formData.factors_Contributing_Injury_ID, data: { ...formData, user_ID: user?.user_ID || '' } })
      toast({ title: t.causesAccident.success, description: t.causesAccident.updateSuccess, variant: 'success' })
      onSuccess()
      onOpenChange(false)
    } catch (err) {
      const errorMsg = (err as any)?.response?.data?.messageVi || 'Cập nhật yếu tố thiết bị thất bại'
      toast({ title: t.causesAccident.error, description: errorMsg, variant: 'destructive' })
    }
  }

  return (
    <Dialog open={open}>
      <DialogContent className="sm:max-w-md p-3" onEscapeKeyDown={() => onOpenChange(false)}>
        <DialogHeader className="pb-1">
          <DialogTitle className="text-base font-bold">{t.causesAccident.edit} {t.causesAccident.title}</DialogTitle>
        </DialogHeader>
        <div className="space-y-2">
          <div>
            <label className="text-xs font-medium block mb-1 text-gray-700">Mã</label>
            <input
              type="text"
              value={formData.factors_Contributing_Injury_ID}
              disabled
              className="w-full px-2 py-1.5 border rounded text-xs bg-gray-100 text-gray-500 border-gray-300 cursor-not-allowed"
            />
          </div>
          <div>
            <label className="text-xs font-medium block mb-1 text-gray-700">{t.causesAccident.name}<span className="text-red-500">*</span></label>
            <input
              type="text"
              placeholder="Tên yếu tố"
              value={formData.factors_Contributing_Injury_Name}
              onChange={(e) => { setFormData({ ...formData, factors_Contributing_Injury_Name: e.target.value }); if (fieldErrors.factors_Contributing_Injury_Name) setFieldErrors({ ...fieldErrors, factors_Contributing_Injury_Name: '' }) }}
              className={`w-full px-2 py-1.5 border rounded text-xs focus:outline-none focus:ring-1 ${fieldErrors.factors_Contributing_Injury_Name ? 'border-red-500 focus:ring-red-500' : 'border-gray-300 focus:ring-gray-400'}`}
            />
            {fieldErrors.factors_Contributing_Injury_Name && <p className="text-red-500 text-xs mt-0.5">{fieldErrors.factors_Contributing_Injury_Name}</p>}
          </div>
          <div>
            <label className="text-xs font-medium block mb-1 text-gray-700">{t.causesAccident.remark}</label>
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
          <Button variant="outline" size="sm" onClick={() => onOpenChange(false)} className="!h-8 !text-xs">{t.causesAccident.cancel}</Button>
          <Button size="sm" onClick={handleSubmit} disabled={updateMutation.isPending} className="!bg-blue-600 hover:!bg-blue-700 !text-white !h-8 !text-xs">
            {updateMutation.isPending ? t.causesAccident.updating : t.causesAccident.update}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
