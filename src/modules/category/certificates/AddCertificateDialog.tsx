import React, { useState, useRef, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, VisuallyHidden, DialogTitle } from '@/components/ui/dialog'
import { useToast } from '@/components/ui/use-toast'
import { useCreateCertificate } from './hooks'
import { useAuthStore } from '@/modules/auth/authStore'
import { useLanguage } from '@/shared/i18n/useLanguage'
import { type Certificate } from './api'

interface AddCertificateDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onSuccess: (newItem: Certificate) => void
}

export default function AddCertificateDialog({ open, onOpenChange, onSuccess }: AddCertificateDialogProps) {
  const { t } = useLanguage()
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
      createCertificateMutation.reset()
      setTimeout(() => certificateIdInputRef.current?.focus(), 0)
    }
  }, [open])

  const validateForm = () => {
    const errors: Record<string, string> = {}
    if (!formData.certificates_ID.trim()) errors.certificates_ID = t.certificates.codeRequired
    if (!formData.certificates_Name.trim()) errors.certificates_Name = t.certificates.nameRequired
    setFieldErrors(errors)
    return Object.keys(errors).length === 0
  }

  const handleSubmit = async () => {
    if (!validateForm()) return
    try {
      const newData = {
        certificates_ID: formData.certificates_ID,
        certificates_Name: formData.certificates_Name,
        remark: formData.remark || null,
        user_serial_Key: user?.user_ID || '',
      }
      await createCertificateMutation.mutateAsync(newData)
      toast({
        title: t.certificates.success,
        description: t.certificates.addSuccess,
        variant: 'success',
      })
      onOpenChange(false)
      // Trả về item mới để optimistic update
      onSuccess({
        certificates_ID: formData.certificates_ID,
        certificates_Name: formData.certificates_Name,
        remark: formData.remark || null,
        user_serial_Key: user?.user_ID || '',
        modified_Date: new Date().toISOString(),
      })
    } catch (err) {
      const errorMsg = (err as any)?.response?.data?.messageVi || (err as any)?.response?.data?.message || t.certificates.addFailed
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
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-sm p-0 gap-0 border-0 shadow-lg rounded-lg overflow-hidden" aria-describedby={undefined}>
        <VisuallyHidden><DialogTitle>{t.certificates.add} {t.certificates.certificateName}</DialogTitle></VisuallyHidden>

        {/* Header - Compact */}
        <div className="flex items-center justify-between px-4 py-2.5 bg-blue-600">
          <span className="text-sm font-medium text-white">{t.certificates.add} {t.certificates.certificateName}</span>
          <button onClick={() => onOpenChange(false)} className="text-white/80 hover:text-white text-lg leading-none">&times;</button>
        </div>

        {/* Form - Compact */}
        <div className="p-3 space-y-2.5">
          <div className="grid grid-cols-2 gap-2.5">
            <div>
              <label className="text-xs text-gray-600 mb-1 block">
                {t.certificates.certificateCode} <span className="text-red-500">*</span>
              </label>
              <input
                ref={certificateIdInputRef}
                type="text"
                placeholder="VD: CC01"
                value={formData.certificates_ID}
                onChange={(e) => {
                  setFormData({ ...formData, certificates_ID: e.target.value })
                  if (fieldErrors.certificates_ID) setFieldErrors({ ...fieldErrors, certificates_ID: '' })
                }}
                className={`w-full px-2.5 py-1.5 text-sm border rounded transition-colors focus:outline-none focus:ring-1 ${fieldErrors.certificates_ID
                  ? 'border-red-300 focus:ring-red-200 bg-red-50'
                  : 'border-gray-300 focus:ring-blue-300 focus:border-blue-400'
                  }`}
              />
              {fieldErrors.certificates_ID && <p className="text-red-500 text-[10px] mt-0.5">{fieldErrors.certificates_ID}</p>}
            </div>

            <div>
              <label className="text-xs text-gray-600 mb-1 block">
                {t.certificates.certificateName} <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                placeholder="VD: Chứng chỉ A"
                value={formData.certificates_Name}
                onChange={(e) => {
                  setFormData({ ...formData, certificates_Name: e.target.value })
                  if (fieldErrors.certificates_Name) setFieldErrors({ ...fieldErrors, certificates_Name: '' })
                }}
                className={`w-full px-2.5 py-1.5 text-sm border rounded transition-colors focus:outline-none focus:ring-1 ${fieldErrors.certificates_Name
                  ? 'border-red-300 focus:ring-red-200 bg-red-50'
                  : 'border-gray-300 focus:ring-blue-300 focus:border-blue-400'
                  }`}
              />
              {fieldErrors.certificates_Name && <p className="text-red-500 text-[10px] mt-0.5">{fieldErrors.certificates_Name}</p>}
            </div>
          </div>

          <div>
            <label className="text-xs text-gray-600 mb-1 block">{t.certificates.remark}</label>
            <input
              type="text"
              placeholder="Ghi chú (không bắt buộc)"
              value={formData.remark}
              onChange={(e) => setFormData({ ...formData, remark: e.target.value })}
              className="w-full px-2.5 py-1.5 text-sm border border-gray-300 rounded transition-colors focus:outline-none focus:ring-1 focus:ring-blue-300 focus:border-blue-400"
            />
          </div>
        </div>

        {/* Footer - Compact */}
        <div className="flex justify-end gap-2 px-3 py-2.5 bg-gray-50 border-t">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => onOpenChange(false)}
            className="h-7 px-3 text-xs"
          >
            {t.certificates.cancel}
          </Button>
          <Button
            size="sm"
            onClick={handleSubmit}
            disabled={createCertificateMutation.isPending}
            className="h-7 px-3 text-xs !bg-blue-600 hover:!bg-blue-700 !text-white"
          >
            {createCertificateMutation.isPending ? t.certificates.adding : t.certificates.add}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}
