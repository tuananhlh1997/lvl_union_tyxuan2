import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog'
import { useToast } from '@/components/ui/use-toast'
import { useCreateFactorInjury } from './factorInjuryHooks'
import { useAuthStore } from '@/modules/auth/authStore'
import { useLanguage } from '@/shared/i18n/useLanguage'

interface AddFactorInjuryDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onSuccess: () => void
}

export default function AddFactorInjuryDialog({ open, onOpenChange, onSuccess }: AddFactorInjuryDialogProps) {
  const { t } = useLanguage()
  const { toast } = useToast()
  const createMutation = useCreateFactorInjury()
  const user = useAuthStore((s) => s.user)
  const [formData, setFormData] = useState({ factors_Contributing_Injury_ID: '', factors_Contributing_Injury_Name: '', remark: '' })
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({})

  useEffect(() => {
    if (open) {
      setFormData({ factors_Contributing_Injury_ID: '', factors_Contributing_Injury_Name: '', remark: '' })
      setFieldErrors({})
      createMutation.reset()
    }
  }, [open])

  const validateForm = () => {
    const errors: Record<string, string> = {}
    if (!formData.factors_Contributing_Injury_ID) errors.factors_Contributing_Injury_ID = t.causesAccident.codeRequired
    if (!formData.factors_Contributing_Injury_Name) errors.factors_Contributing_Injury_Name = t.causesAccident.nameRequired
    setFieldErrors(errors)
    return Object.keys(errors).length === 0
  }

  const handleSubmit = async () => {
    if (!validateForm()) return
    try {
      await createMutation.mutateAsync({ ...formData, user_ID: user?.user_ID || '' })
      toast({ title: t.causesAccident.success, description: t.causesAccident.addSuccess, variant: 'success' })
      onSuccess()
      onOpenChange(false)
    } catch (err) {
      const errorMsg = (err as any)?.response?.data?.messageVi || 'Thêm yếu tố thiết bị thất bại'
      toast({ title: t.causesAccident.error, description: errorMsg, variant: 'destructive' })
    }
  }

  return (
    <Dialog open={open}>
      <DialogContent className="sm:max-w-md p-3" onEscapeKeyDown={() => onOpenChange(false)}>
        <DialogHeader className="pb-1">
          <DialogTitle className="text-base font-bold">{t.causesAccident.add} {t.causesAccident.title}</DialogTitle>
        </DialogHeader>
        <div className="space-y-2">
          <div>
            <label className="text-xs font-medium block mb-1 text-gray-700">{t.causesAccident.code}<span className="text-red-500">*</span></label>
            <input
              type="text"
              placeholder="Mã"
              value={formData.factors_Contributing_Injury_ID}
              onChange={(e) => { setFormData({ ...formData, factors_Contributing_Injury_ID: e.target.value }); if (fieldErrors.factors_Contributing_Injury_ID) setFieldErrors({ ...fieldErrors, factors_Contributing_Injury_ID: '' }) }}
              className={`w-full px-2 py-1.5 border rounded text-xs focus:outline-none focus:ring-1 ${fieldErrors.factors_Contributing_Injury_ID ? 'border-red-500 focus:ring-red-500' : 'border-gray-300 focus:ring-gray-400'}`}
            />
            {fieldErrors.factors_Contributing_Injury_ID && <p className="text-red-500 text-xs mt-0.5">{fieldErrors.factors_Contributing_Injury_ID}</p>}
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
          <Button size="sm" onClick={handleSubmit} disabled={createMutation.isPending} className="!bg-blue-600 hover:!bg-blue-700 !text-white !h-8 !text-xs">
            {createMutation.isPending ? t.causesAccident.adding : t.causesAccident.add}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
