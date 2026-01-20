import React, { useState, useRef, useEffect } from 'react'
import { type ContractType } from './api'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog'
import { useToast } from '@/components/ui/use-toast'
import { useUpdateContractType } from './hooks'
import { useLanguage } from '@/shared/i18n/useLanguage'
import { useAuthStore } from '@/modules/auth/authStore'

interface EditContractTypeDialogProps {
  open: boolean
  data: ContractType | null
  onOpenChange: (open: boolean) => void
  onSuccess: () => void
}

export default function EditContractTypeDialog({ open, data, onOpenChange, onSuccess }: EditContractTypeDialogProps) {
  const { t } = useLanguage()
  const { toast } = useToast()
  const updateContractTypeMutation = useUpdateContractType()
  const user = useAuthStore((s) => s.user)
  const [formData, setFormData] = useState({ contract_Serial_Key: '', contract_Name: '' })
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({})
  const contractTypeNameInputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (open && data) {
      setFormData({ contract_Serial_Key: data.contract_Serial_Key, contract_Name: data.contract_Name })
      setFieldErrors({})
      updateContractTypeMutation.reset()
      setTimeout(() => contractTypeNameInputRef.current?.focus(), 0)
    }
  }, [open, data])

  const validateForm = () => {
    const errors: Record<string, string> = {}
    if (!formData.contract_Name.trim()) errors.contract_Name = t.contractType.nameRequired
    setFieldErrors(errors)
    return Object.keys(errors).length === 0
  }

  const handleSubmit = async () => {
    if (!validateForm()) return
    try {
      await updateContractTypeMutation.mutateAsync({
        contract_Serial_Key: formData.contract_Serial_Key,
        contract_Name: formData.contract_Name,
        user_Serial_Key: user?.user_ID || '',
      })
      toast({
        title: t.contractType.success,
        description: t.contractType.updateSuccess,
        variant: 'success',
      })
      onOpenChange(false)
      onSuccess()
    } catch (err: any) {
      const errorMsg = (err?.response?.data?.messageVi || err?.response?.data?.message || t.contractType.updateFailed)
      toast({
        title: t.contractType.error,
        description: errorMsg,
        variant: 'destructive',
      })
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-sm p-3">
        <DialogHeader className="pb-1">
          <DialogTitle className="text-base font-bold">{t.contractType.edit} {t.contractType.title}</DialogTitle>
        </DialogHeader>

        <div className="space-y-2">
          <div>
            <label className="text-xs font-medium block mb-1 text-gray-700">{t.contractType.code}</label>
            <input
              type="text"
              value={formData.contract_Serial_Key}
              disabled
              className="w-full px-2 py-1.5 border rounded text-xs bg-gray-100 text-gray-500 border-gray-300 cursor-not-allowed"
            />
          </div>
          <div>
            <label className="text-xs font-medium block mb-1 text-gray-700">{t.contractType.name} <span className="text-red-500">*</span></label>
            <input
              ref={contractTypeNameInputRef}
              type="text"
              placeholder={t.contractType.name}
              value={formData.contract_Name}
              onChange={(e) => {
                setFormData({ ...formData, contract_Name: e.target.value })
                if (fieldErrors.contract_Name) setFieldErrors({ ...fieldErrors, contract_Name: '' })
              }}
              className={`w-full px-2 py-1.5 border rounded text-xs focus:outline-none focus:ring-1 ${
                fieldErrors.contract_Name 
                  ? 'border-red-500 focus:ring-red-500' 
                  : 'border-gray-300 focus:ring-gray-400'
              }`}
            />
            {fieldErrors.contract_Name && <p className="text-red-500 text-xs mt-0.5">{fieldErrors.contract_Name}</p>}
          </div>
        </div>
        <DialogFooter className="gap-2 pt-2">
          <Button variant="outline" size="sm" onClick={(e) => {
            e.stopPropagation()
            onOpenChange(false)
          }} className="!h-8 !text-xs">
            {t.contractType.cancel}
          </Button>
          <Button size="sm" onClick={handleSubmit} disabled={updateContractTypeMutation.isPending} className="!bg-blue-600 hover:!bg-blue-700 !text-white !h-8 !text-xs">
            {updateContractTypeMutation.isPending ? t.contractType.updating : t.contractType.update}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
