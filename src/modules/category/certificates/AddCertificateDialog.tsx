import React, { useState, useRef, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog'
import { useToast } from '@/components/ui/use-toast'
import { useCreateCertificate } from './hooks'
import { useAuthStore } from '@/modules/auth/authStore'
import { useLanguage } from '@/shared/i18n/useLanguage'

interface AddCertificateDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onSuccess: () => void
}

export default function AddCertificateDialog({ open, onOpenChange, onSuccess }: AddCertificateDialogProps) {
  const { t, language } = useLanguage()
  const { toast } = useToast()
  const createCertificateMutation = useCreateCertificate()
  const user = useAuthStore((s) => s.user)
  const [formData, setFormData] = useState({ certificates_ID: '', certificates_Name: '', remark: '' })
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({})
  const certificateIdInputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (open) {
      setFormData({ certificates_ID: '', certificates_Name: '', remark: '' })
      setFieldErrors({})
      setTimeout(() => certificateIdInputRef.current?.focus(), 0)
    }
  }, [open])

  const validateForm = () => {
    const errors: Record<string, string> = {}
    if (!formData.certificates_ID.trim()) errors.certificates_ID = t.certificates.certificateCode + ' ' + t.auth.fillAllFields.split(' ')[2]
    if (!formData.certificates_Name.trim()) errors.certificates_Name = t.certificates.certificateName + ' ' + t.auth.fillAllFields.split(' ')[2]
    setFieldErrors(errors)
    return Object.keys(errors).length === 0
  }

  const handleSubmit = async () => {
    if (!validateForm()) return
    try {
      await createCertificateMutation.mutateAsync({
        certificates_ID: formData.certificates_ID,
        certificates_Name: formData.certificates_Name,
        remark: formData.remark || null,
        user_serial_Key: user?.user_ID || '',
      })
      toast({
        title: t.certificates.success,
        description: t.certificates.addSuccess,
        variant: 'success',
      })
      onOpenChange(false)
      onSuccess()
    } catch (err: any) {
      const errorMsg = language === 'vi' ? (err?.response?.data?.messageVi || err?.response?.data?.message) : (err?.response?.data?.message || err?.response?.data?.messageVi) || t.certificates.addFailed
      if (errorMsg) {
        toast({
          title: t.certificates.error,
          description: errorMsg,
          variant: 'destructive',
        })
      }
    }
  }

  return (
    <Dialog open={open}>
      <DialogContent className="sm:max-w-sm p-3" onEscapeKeyDown={() => onOpenChange(false)}>
        <DialogHeader className="pb-1">
          <DialogTitle className="text-base font-bold">{t.certificates.addCertificate}</DialogTitle>
        </DialogHeader>

        <div className="space-y-2">
          <div>
            <label className="text-xs font-medium block mb-1 text-gray-700">{t.certificates.certificateCode}<span className="text-red-500">*</span></label>
            <input
              ref={certificateIdInputRef}
              type="text"
              placeholder={t.certificates.certificateCode}
              value={formData.certificates_ID}
              onChange={(e) => {
                setFormData({ ...formData, certificates_ID: e.target.value })
                if (fieldErrors.certificates_ID) setFieldErrors({ ...fieldErrors, certificates_ID: '' })
              }}
              className={`w-full px-2 py-1.5 border rounded text-xs focus:outline-none focus:ring-1 ${
                fieldErrors.certificates_ID 
                  ? 'border-red-500 focus:ring-red-500' 
                  : 'border-gray-300 focus:ring-gray-400'
              }`}
            />
            {fieldErrors.certificates_ID && <p className="text-red-500 text-xs mt-0.5">{fieldErrors.certificates_ID}</p>}
          </div>
          <div>
            <label className="text-xs font-medium block mb-1 text-gray-700">{t.certificates.certificateName}<span className="text-red-500">*</span></label>
            <input
              type="text"
              placeholder={t.certificates.certificateName}
              value={formData.certificates_Name}
              onChange={(e) => {
                setFormData({ ...formData, certificates_Name: e.target.value })
                if (fieldErrors.certificates_Name) setFieldErrors({ ...fieldErrors, certificates_Name: '' })
              }}
              className={`w-full px-2 py-1.5 border rounded text-xs focus:outline-none focus:ring-1 ${
                fieldErrors.certificates_Name 
                  ? 'border-red-500 focus:ring-red-500' 
                  : 'border-gray-300 focus:ring-gray-400'
              }`}
            />
            {fieldErrors.certificates_Name && <p className="text-red-500 text-xs mt-0.5">{fieldErrors.certificates_Name}</p>}
          </div>
          <div>
            <label className="text-xs font-medium block mb-1 text-gray-700">{t.certificates.remark}</label>
            <input
              type="text"
              placeholder={t.certificates.remark}
              value={formData.remark}
              onChange={(e) => setFormData({ ...formData, remark: e.target.value })}
              className="w-full px-2 py-1.5 border rounded text-xs focus:outline-none focus:ring-1 border-gray-300 focus:ring-gray-400"
            />
          </div>
        </div>
        <DialogFooter className="gap-2 pt-2">
          <Button variant="outline" size="sm" onClick={(e) => {
            e.stopPropagation()
            onOpenChange(false)
          }} className="!h-8 !text-xs">
            {t.certificates.cancel}
          </Button>
          <Button size="sm" onClick={handleSubmit} disabled={createCertificateMutation.isPending} className="!bg-blue-600 hover:!bg-blue-700 !text-white !h-8 !text-xs">
            {createCertificateMutation.isPending ? t.certificates.adding : t.certificates.add}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
