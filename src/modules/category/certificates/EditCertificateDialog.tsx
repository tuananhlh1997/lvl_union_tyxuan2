import React, { useState, useEffect, useRef } from 'react'
import { type Certificate } from './api'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog'
import { useToast } from '@/components/ui/use-toast'
import { useUpdateCertificate } from './hooks'
import { useAuthStore } from '@/modules/auth/authStore'
import { useLanguage } from '@/shared/i18n/useLanguage'

interface EditCertificateDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onSuccess: () => void
  data: Certificate | null
}

export default function EditCertificateDialog({ open, onOpenChange, onSuccess, data }: EditCertificateDialogProps) {
  const { t, language } = useLanguage()
  const { toast } = useToast()
  const updateCertificateMutation = useUpdateCertificate()
  const user = useAuthStore((s) => s.user)
  const [formData, setFormData] = useState({ certificates_ID: '', certificates_Name: '', remark: '' })
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({})
  const certificateIdInputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (data && open) {
      setFormData({
        certificates_ID: data.certificates_ID,
        certificates_Name: data.certificates_Name,
        remark: data.remark || '',
      })
      setFieldErrors({})
      setTimeout(() => certificateIdInputRef.current?.focus(), 0)
    }
  }, [data, open])

  const validateForm = () => {
    const errors: Record<string, string> = {}
    if (!formData.certificates_ID.trim()) errors.certificates_ID = t.certificates.certificateCode + ' ' + t.auth.fillAllFields.split(' ')[2]
    if (!formData.certificates_Name.trim()) errors.certificates_Name = t.certificates.certificateName + ' ' + t.auth.fillAllFields.split(' ')[2]
    setFieldErrors(errors)
    return Object.keys(errors).length === 0
  }

  const handleSubmit = async () => {
    if (!validateForm() || !data) return
    try {
      await updateCertificateMutation.mutateAsync({
        certificateId: data.certificates_ID,
        data: {
          certificates_ID: formData.certificates_ID,
          certificates_Name: formData.certificates_Name,
          remark: formData.remark || null,
          user_serial_Key: user?.user_ID || '',
        },
      })
      toast({
        title: t.certificates.success,
        description: t.certificates.updateSuccess,
        variant: 'success',
      })
      onOpenChange(false)
      onSuccess()
    } catch (err: any) {
      const errorMsg = language === 'vi' ? (err?.response?.data?.messageVi || err?.response?.data?.message) : (err?.response?.data?.message || err?.response?.data?.messageVi) || t.certificates.updateFailed
      if (errorMsg) {
        toast({
          title: t.certificates.error,
          description: errorMsg,
          variant: 'destructive',
        })
      }
    }
  }

  if (!data) return null

  return (
    <Dialog open={open}>
      <DialogContent className="sm:max-w-sm p-3" onEscapeKeyDown={() => onOpenChange(false)}>
        <DialogHeader className="pb-1">
          <DialogTitle className="text-base font-bold">{t.certificates.editCertificate}</DialogTitle>
        </DialogHeader>

        <div className="space-y-2">
          <div>
            <label className="text-xs font-medium block mb-1 text-gray-700">{t.certificates.certificateCode}<span className="text-red-500">*</span></label>
            <input
              ref={certificateIdInputRef}
              type="text"
              placeholder={t.certificates.certificateCode}
              value={formData.certificates_ID}
              disabled
              className="w-full px-2 py-1.5 border rounded text-xs bg-gray-100 text-gray-500 cursor-not-allowed border-gray-300"
            />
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
          <Button size="sm" onClick={handleSubmit} disabled={updateCertificateMutation.isPending} className="!bg-blue-600 hover:!bg-blue-700 !text-white !h-8 !text-xs">
            {updateCertificateMutation.isPending ? t.certificates.updating : t.certificates.update}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
