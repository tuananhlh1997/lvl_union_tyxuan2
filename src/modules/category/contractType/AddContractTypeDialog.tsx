import { useState, useRef, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, VisuallyHidden, DialogTitle } from '@/components/ui/dialog'
import { useToast } from '@/components/ui/use-toast'
import { useCreateContractType } from './hooks'
import { useLanguage } from '@/shared/i18n/useLanguage'
import { useAuthStore } from '@/modules/auth/authStore'
import { type ContractType } from './api'

interface AddContractTypeDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onSuccess: (newItem: ContractType) => void
}

export default function AddContractTypeDialog({ open, onOpenChange, onSuccess }: AddContractTypeDialogProps) {
  const { t } = useLanguage()
  const { toast } = useToast()
  const createContractTypeMutation = useCreateContractType()
  const user = useAuthStore((s) => s.user)
  const [formData, setFormData] = useState({ contract_Serial_Key: '', contract_Name: '' })
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({})
  const contractTypeIdInputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (open) {
      setFormData({ contract_Serial_Key: '', contract_Name: '' })
      setFieldErrors({})
      createContractTypeMutation.reset()
      setTimeout(() => contractTypeIdInputRef.current?.focus(), 0)
    }
  }, [open])

  const validateForm = () => {
    const errors: Record<string, string> = {}
    if (!formData.contract_Serial_Key.trim()) errors.contract_Serial_Key = 'Mã không được bỏ trống'
    if (!formData.contract_Name.trim()) errors.contract_Name = t.contractType.nameRequired
    setFieldErrors(errors)
    return Object.keys(errors).length === 0
  }

  const handleSubmit = async () => {
    if (!validateForm()) return
    try {
      const newItem = {
        contract_Serial_Key: formData.contract_Serial_Key,
        contract_Name: formData.contract_Name,
        user_Serial_Key: user?.user_ID || '',
      }
      await createContractTypeMutation.mutateAsync(newItem)

      toast({
        title: t.contractType.success,
        description: t.contractType.addSuccess,
        variant: 'success',
      })
      onOpenChange(false)
      onSuccess({
        ...newItem,
        modified_Date: new Date().toISOString(),
      })
    } catch (err: any) {
      const errorMsg = (err?.response?.data?.messageVi || err?.response?.data?.message) || t.contractType.addFailed
      if (errorMsg) {
        toast({
          title: t.contractType.error,
          description: errorMsg,
          variant: 'destructive',
        })
      }
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-sm p-0 gap-0 border-0 shadow-lg rounded-lg overflow-hidden" aria-describedby={undefined}>
        <VisuallyHidden><DialogTitle>{t.contractType.add} {t.contractType.title}</DialogTitle></VisuallyHidden>

        <div className="flex items-center justify-between px-4 py-2.5 bg-blue-600">
          <span className="text-sm font-medium text-white">{t.contractType.add} {t.contractType.title}</span>
          <button onClick={() => onOpenChange(false)} className="text-white/80 hover:text-white text-lg leading-none">&times;</button>
        </div>

        <div className="p-3 space-y-2.5">
          <div>
            <label className="text-xs text-gray-600 mb-1 block">{t.contractType.contractTypeCode}<span className="text-red-500">*</span></label>
            <input
              ref={contractTypeIdInputRef}
              type="text"
              placeholder={t.contractType.contractTypeCode}
              value={formData.contract_Serial_Key}
              onChange={(e) => {
                setFormData({ ...formData, contract_Serial_Key: e.target.value })
                if (fieldErrors.contract_Serial_Key) setFieldErrors({ ...fieldErrors, contract_Serial_Key: '' })
              }}
              className={`w-full px-2.5 py-1.5 text-sm border rounded focus:outline-none focus:ring-1 ${fieldErrors.contract_Serial_Key
                ? 'border-red-300 focus:ring-red-200 bg-red-50'
                : 'border-gray-300 focus:ring-blue-300 focus:border-blue-400'
                }`}
            />
            {fieldErrors.contract_Serial_Key && <p className="text-red-500 text-[10px] mt-0.5">{fieldErrors.contract_Serial_Key}</p>}
          </div>
          <div>
            <label className="text-xs text-gray-600 mb-1 block">{t.contractType.contractTypeName}<span className="text-red-500">*</span></label>
            <input
              type="text"
              placeholder={t.contractType.contractTypeName}
              value={formData.contract_Name}
              onChange={(e) => {
                setFormData({ ...formData, contract_Name: e.target.value })
                if (fieldErrors.contract_Name) setFieldErrors({ ...fieldErrors, contract_Name: '' })
              }}
              className={`w-full px-2.5 py-1.5 text-sm border rounded focus:outline-none focus:ring-1 ${fieldErrors.contract_Name
                ? 'border-red-300 focus:ring-red-200 bg-red-50'
                : 'border-gray-300 focus:ring-blue-300 focus:border-blue-400'
                }`}
            />
            {fieldErrors.contract_Name && <p className="text-red-500 text-[10px] mt-0.5">{fieldErrors.contract_Name}</p>}
          </div>
        </div>

        <div className="flex justify-end gap-2 px-3 py-2.5 bg-gray-50 border-t">
          <Button variant="ghost" size="sm" onClick={() => onOpenChange(false)} className="h-7 px-3 text-xs">
            {t.contractType.cancel}
          </Button>
          <Button size="sm" onClick={handleSubmit} disabled={createContractTypeMutation.isPending} className="h-7 px-3 text-xs !bg-blue-600 hover:!bg-blue-700 !text-white">
            {createContractTypeMutation.isPending ? t.contractType.adding : t.contractType.add}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}
