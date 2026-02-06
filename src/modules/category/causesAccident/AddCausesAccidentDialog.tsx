import { useState, useEffect, useRef } from 'react'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, VisuallyHidden, DialogTitle } from '@/components/ui/dialog'
import { useToast } from '@/components/ui/use-toast'
import { useCreateCausesAccident, useTypeAccidents, useTypeAccidentDetails } from './hooks'
import { useAuthStore } from '@/modules/auth/authStore'
import { generateAccidentIdApi, type CausesAccident } from './api'
import { Combobox } from '@/components/ui/combobox'
import { useLanguage } from '@/shared/i18n/useLanguage'

interface AddCausesAccidentDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onSuccess: (newItem: CausesAccident) => void
}

export default function AddCausesAccidentDialog({ open, onOpenChange, onSuccess }: AddCausesAccidentDialogProps) {
  const { t } = useLanguage()
  const { toast } = useToast()
  const createMutation = useCreateCausesAccident()
  const user = useAuthStore((s) => s.user)
  const { data: typeAccidents = [] } = useTypeAccidents()
  const { data: typeDetails = [] } = useTypeAccidentDetails()
  const [formData, setFormData] = useState({ causes_Accident_ID: '', type_Accident: '', type_Accident_Detail: '', causes_Accident_Name: '', type_Job: '', remark: '' })
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({})
  const nameInputRef = useRef<HTMLInputElement>(null)

  const typeOptions = typeAccidents.map(t => ({ value: t.key, label: `${t.key} - ${t.name}` }))
  const detailOptions = typeDetails.map(d => ({ value: d.key, label: `${d.key} - ${d.name}` }))

  useEffect(() => {
    if (open) {
      setFormData({ causes_Accident_ID: '', type_Accident: '', type_Accident_Detail: '', causes_Accident_Name: '', type_Job: '', remark: '' })
      setFieldErrors({})
      createMutation.reset()
      setTimeout(() => nameInputRef.current?.focus(), 0)
    }
  }, [open])

  useEffect(() => {
    const generateId = async () => {
      if (!formData.type_Accident) return

      const shouldGenerate = formData.type_Accident !== '1' || (formData.type_Accident === '1' && formData.type_Accident_Detail)
      if (!shouldGenerate) return

      try {
        const response = await generateAccidentIdApi({
          type_Accident: formData.type_Accident,
          type_Accident_Detail: formData.type_Accident === '1' ? formData.type_Accident_Detail : ''
        })
        setFormData(prev => ({ ...prev, causes_Accident_ID: response.data.data }))
      } catch (err) {
        console.error('Generate ID error:', err)
      }
    }
    generateId()
  }, [formData.type_Accident, formData.type_Accident_Detail])

  const validateForm = () => {
    const errors: Record<string, string> = {}
    if (!formData.causes_Accident_ID) errors.causes_Accident_ID = t.causesAccident.codeRequired
    if (!formData.type_Accident) errors.type_Accident = t.causesAccident.typeRequired
    if (!formData.causes_Accident_Name) errors.causes_Accident_Name = t.causesAccident.nameRequired
    setFieldErrors(errors)
    return Object.keys(errors).length === 0
  }

  const handleSubmit = async () => {
    if (!validateForm()) return
    try {
      const newData = { ...formData, user_ID: user?.user_ID || '' }
      await createMutation.mutateAsync(newData)
      toast({
        title: t.causesAccident.success,
        description: t.causesAccident.addSuccess,
        variant: 'success',
      })
      onOpenChange(false)
      onSuccess({
        ...newData,
        causes_Accident_ID: formData.causes_Accident_ID, // Ensure ID is correct
        modified_Date: new Date().toISOString()
      } as CausesAccident)
    } catch (err) {
      const errorMsg = (err as any)?.response?.data?.messageVi || (err as any)?.response?.data?.message || t.causesAccident.addFailed
      if (errorMsg) {
        toast({
          title: t.causesAccident.error,
          description: errorMsg,
          variant: 'destructive',
        })
      }
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md p-0 gap-0 border-0 shadow-lg rounded-lg overflow-hidden" aria-describedby={undefined}>
        <VisuallyHidden><DialogTitle>{t.causesAccident.add} {t.causesAccident.name}</DialogTitle></VisuallyHidden>

        {/* Header - Compact */}
        <div className="flex items-center justify-between px-4 py-2.5 bg-blue-600">
          <span className="text-sm font-medium text-white">{t.causesAccident.add} {t.causesAccident.name}</span>
          <button onClick={() => onOpenChange(false)} className="text-white/80 hover:text-white text-lg leading-none">&times;</button>
        </div>

        <div className="p-3 space-y-2.5">
          <div className="grid grid-cols-2 gap-2.5">
            <div>
              <label className="text-xs text-gray-600 mb-1 block">{t.causesAccident.typeAccident}<span className="text-red-500">*</span></label>
              <Combobox
                options={typeOptions}
                value={formData.type_Accident}
                onValueChange={(value) => {
                  setFormData({ ...formData, type_Accident: value, type_Accident_Detail: '', causes_Accident_ID: '' })
                  if (fieldErrors.type_Accident) setFieldErrors({ ...fieldErrors, type_Accident: '' })
                }}
                placeholder={t.causesAccident.selectType}
                compact
              />
              {fieldErrors.type_Accident && <p className="text-red-500 text-[10px] mt-0.5">{fieldErrors.type_Accident}</p>}
            </div>

            {formData.type_Accident === '1' && (
              <div>
                <label className="text-xs text-gray-600 mb-1 block">{t.causesAccident.detail}<span className="text-red-500">*</span></label>
                <Combobox
                  options={detailOptions}
                  value={formData.type_Accident_Detail}
                  onValueChange={(value) => setFormData({ ...formData, type_Accident_Detail: value })}
                  placeholder={t.causesAccident.selectDetail}
                  compact
                />
              </div>
            )}
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <div>
              <label className="text-xs text-gray-600 mb-1 block">{t.causesAccident.code}</label>
              <input
                type="text"
                value={formData.causes_Accident_ID}
                disabled
                className="w-full px-2.5 py-1.5 text-sm border border-gray-200 rounded bg-gray-100 text-gray-500 cursor-not-allowed"
              />
            </div>
            <div>
              <label className="text-xs text-gray-600 mb-1 block">{t.causesAccident.jobType}</label>
              <input
                type="text"
                placeholder={t.causesAccident.jobTypePlaceholder}
                value={formData.type_Job}
                onChange={(e) => setFormData({ ...formData, type_Job: e.target.value })}
                className="w-full px-2.5 py-1.5 text-sm border border-gray-300 rounded focus:outline-none focus:ring-1 focus:ring-blue-300 focus:border-blue-400"
              />
            </div>
          </div>

          <div>
            <label className="text-xs text-gray-600 mb-1 block">{t.causesAccident.name}<span className="text-red-500">*</span></label>
            <input
              ref={nameInputRef}
              type="text"
              placeholder={t.causesAccident.namePlaceholder}
              value={formData.causes_Accident_Name}
              onChange={(e) => {
                setFormData({ ...formData, causes_Accident_Name: e.target.value })
                if (fieldErrors.causes_Accident_Name) setFieldErrors({ ...fieldErrors, causes_Accident_Name: '' })
              }}
              className={`w-full px-2.5 py-1.5 text-sm border rounded focus:outline-none focus:ring-1 ${fieldErrors.causes_Accident_Name
                ? 'border-red-300 focus:ring-red-200 bg-red-50'
                : 'border-gray-300 focus:ring-blue-300 focus:border-blue-400'
                }`}
            />
            {fieldErrors.causes_Accident_Name && <p className="text-red-500 text-[10px] mt-0.5">{fieldErrors.causes_Accident_Name}</p>}
          </div>

          <div>
            <label className="text-xs text-gray-600 mb-1 block">{t.causesAccident.remark}</label>
            <input
              type="text"
              placeholder={t.causesAccident.remark}
              value={formData.remark}
              onChange={(e) => setFormData({ ...formData, remark: e.target.value })}
              className="w-full px-2.5 py-1.5 text-sm border border-gray-300 rounded focus:outline-none focus:ring-1 focus:ring-blue-300 focus:border-blue-400"
            />
          </div>
        </div>

        <div className="flex justify-end gap-2 px-3 py-2.5 bg-gray-50 border-t">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => onOpenChange(false)}
            className="h-7 px-3 text-xs"
          >
            {t.causesAccident.cancel}
          </Button>
          <Button
            size="sm"
            onClick={handleSubmit}
            disabled={createMutation.isPending}
            className="h-7 px-3 text-xs !bg-blue-600 hover:!bg-blue-700 !text-white"
          >
            {createMutation.isPending ? t.causesAccident.adding : t.causesAccident.add}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}
