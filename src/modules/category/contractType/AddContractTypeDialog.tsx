import React, { useState, useRef, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog'
import { useToast } from '@/components/ui/use-toast'
import { useCreateContractType, useContractTypes } from './hooks'
import { useLanguage } from '@/shared/i18n/useLanguage'
import { useAuthStore } from '@/modules/auth/authStore'

interface AddContractTypeDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onSuccess: () => void
}

export default function AddContractTypeDialog({ open, onOpenChange, onSuccess }: AddContractTypeDialogProps) {
  const { t } = useLanguage()
  const { toast } = useToast()
  const createContractTypeMutation = useCreateContractType()
  const { data: contractTypes = [] } = useContractTypes()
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
    if (!formData.contract_Serial_Key.trim()) errors.contract_Serial_Key = t.contractType.codeRequired
    if (!formData.contract_Name.trim()) errors.contract_Name = t.contractType.nameRequired
    setFieldErrors(errors)
    return Object.keys(errors).length === 0
  }

  const handleSubmit = async () => {
    if (!validateForm()) return
    try {
      await createContractTypeMutation.mutateAsync({
        contract_Serial_Key: formData.contract_Serial_Key,
        contract_Name: formData.contract_Name,
        user_Serial_Key: user?.user_ID || '',
      })
      toast({
        title: t.contractType.success,
        description: t.contractType.addSuccess,
        variant: 'success',
      })
      onOpenChange(false)
      onSuccess()
      setFormData({ contract_Serial_Key: '', contract_Name: '' })
      setFieldErrors({})
    } catch (err) {
      const errorMsg = language === 'vi' ? (err?.response?.data?.messageVi || err?.response?.data?.message) : (err?.response?.data?.message || err?.response?.data?.messageVi) || t.contractType.addFailed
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
          <DialogTitle className="text-base font-bold">{t.contractType.add} {t.contractType.title}</DialogTitle>
        </DialogHeader>

        <div className="space-y-2">
          <div>
            <label className="text-xs font-medium block mb-1 text-gray-700">{t.contractType.contractTypeCode}<span className="text-red-500">*</span></label>
            <input
              ref={contractTypeIdInputRef}
              type="text"
              placeholder={t.contractType.contractTypeCode}
              value={formData.contract_Serial_Key}
              onChange={(e) => {
                setFormData({ ...formData, contract_Serial_Key: e.target.value })
                if (fieldErrors.contract_Serial_Key) setFieldErrors({ ...fieldErrors, contract_Serial_Key: '' })
              }}
              className={`w-full px-2 py-1.5 border rounded text-xs focus:outline-none focus:ring-1 ${
                fieldErrors.contract_Serial_Key 
                  ? 'border-red-500 focus:ring-red-500' 
                  : 'border-gray-300 focus:ring-gray-400'
              }`}
            />
            {fieldErrors.contract_Serial_Key && <p className="text-red-500 text-xs mt-0.5">{fieldErrors.contract_Serial_Key}</p>}
          </div>
          <div>
            <label className="text-xs font-medium block mb-1 text-gray-700">{t.contractType.contractTypeName}<span className="text-red-500">*</span></label>
            <input
              type="text"
              placeholder={t.contractType.contractTypeName}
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
          <Button size="sm" onClick={handleSubmit} disabled={createContractTypeMutation.isPending} className="!bg-blue-600 hover:!bg-blue-700 !text-white !h-8 !text-xs">
            {createContractTypeMutation.isPending ? t.contractType.adding : t.contractType.add}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
