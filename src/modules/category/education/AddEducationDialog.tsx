import React, { useState, useRef, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, VisuallyHidden, DialogTitle } from '@/components/ui/dialog'
import { useToast } from '@/components/ui/use-toast'
import { useCreateEducation } from './hooks'
import { useAuthStore } from '@/modules/auth/authStore'
import { useLanguage } from '@/shared/i18n/useLanguage'
import type { Education } from './api'

interface AddEducationDialogProps {
    open: boolean
    onOpenChange: (open: boolean) => void
    onSuccess: (newItem: Education) => void
}

export default function AddEducationDialog({ open, onOpenChange, onSuccess }: AddEducationDialogProps) {
    const { t } = useLanguage()
    const { toast } = useToast()
    const createEducationMutation = useCreateEducation()
    const user = useAuthStore((s) => s.user)
    const [formData, setFormData] = useState({ education_ID: '', education_Name: '', remark: '' })
    const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({})
    const educationIdInputRef = useRef<HTMLInputElement>(null)

    useEffect(() => {
        if (open) {
            setFormData({ education_ID: '', education_Name: '', remark: '' })
            setFieldErrors({})
            createEducationMutation.reset()
            setTimeout(() => educationIdInputRef.current?.focus(), 0)
        }
    }, [open])

    const validateForm = () => {
        const errors: Record<string, string> = {}
        if (!formData.education_ID.trim()) errors.education_ID = t.education.codeRequired
        if (!formData.education_Name.trim()) errors.education_Name = t.education.nameRequired
        setFieldErrors(errors)
        return Object.keys(errors).length === 0
    }

    const handleSubmit = async () => {
        if (!validateForm()) return
        try {
            const newData = {
                education_ID: formData.education_ID,
                education_Name: formData.education_Name,
                remark: formData.remark || null,
                user_serial_Key: user?.user_ID || '',
            }
            await createEducationMutation.mutateAsync(newData)
            toast({
                title: t.education.success,
                description: t.education.addSuccess,
                variant: 'success',
            })
            onOpenChange(false)
            // Trả về item mới để optimistic update
            onSuccess({
                education_ID: formData.education_ID,
                education_Name: formData.education_Name,
                remark: formData.remark || null,
                user_serial_Key: user?.user_ID || '',
                modified_Date: new Date().toISOString(),
            })
        } catch (err) {
            const errorMsg = (err as any)?.response?.data?.messageVi || (err as any)?.response?.data?.message || t.education.addFailed
            if (errorMsg) {
                toast({
                    title: t.education.error,
                    description: errorMsg,
                    variant: 'destructive',
                })
            }
        }
    }

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-sm p-0 gap-0 border-0 shadow-lg rounded-lg overflow-hidden" aria-describedby={undefined}>
                <VisuallyHidden><DialogTitle>{t.education.add} {t.education.educationName}</DialogTitle></VisuallyHidden>
                {/* Header - Compact */}
                <div className="flex items-center justify-between px-4 py-2.5 bg-blue-600">
                    <span className="text-sm font-medium text-white">{t.education.add} {t.education.educationName}</span>
                    <button onClick={() => onOpenChange(false)} className="text-white/80 hover:text-white text-lg leading-none">&times;</button>
                </div>

                {/* Form - Compact */}
                <div className="p-3 space-y-2.5">
                    <div className="grid grid-cols-2 gap-2.5">
                        <div>
                            <label className="text-xs text-gray-600 mb-1 block">
                                {t.education.educationCode} <span className="text-red-500">*</span>
                            </label>
                            <input
                                ref={educationIdInputRef}
                                type="text"
                                placeholder="VD: DH01"
                                value={formData.education_ID}
                                onChange={(e) => {
                                    setFormData({ ...formData, education_ID: e.target.value })
                                    if (fieldErrors.education_ID) setFieldErrors({ ...fieldErrors, education_ID: '' })
                                }}
                                className={`w-full px-2.5 py-1.5 text-sm border rounded transition-colors focus:outline-none focus:ring-1 ${fieldErrors.education_ID
                                    ? 'border-red-300 focus:ring-red-200 bg-red-50'
                                    : 'border-gray-300 focus:ring-blue-300 focus:border-blue-400'
                                    }`}
                            />
                            {fieldErrors.education_ID && <p className="text-red-500 text-[10px] mt-0.5">{fieldErrors.education_ID}</p>}
                        </div>

                        <div>
                            <label className="text-xs text-gray-600 mb-1 block">
                                {t.education.educationName} <span className="text-red-500">*</span>
                            </label>
                            <input
                                type="text"
                                placeholder="VD: Đại học"
                                value={formData.education_Name}
                                onChange={(e) => {
                                    setFormData({ ...formData, education_Name: e.target.value })
                                    if (fieldErrors.education_Name) setFieldErrors({ ...fieldErrors, education_Name: '' })
                                }}
                                className={`w-full px-2.5 py-1.5 text-sm border rounded transition-colors focus:outline-none focus:ring-1 ${fieldErrors.education_Name
                                    ? 'border-red-300 focus:ring-red-200 bg-red-50'
                                    : 'border-gray-300 focus:ring-blue-300 focus:border-blue-400'
                                    }`}
                            />
                            {fieldErrors.education_Name && <p className="text-red-500 text-[10px] mt-0.5">{fieldErrors.education_Name}</p>}
                        </div>
                    </div>

                    <div>
                        <label className="text-xs text-gray-600 mb-1 block">{t.education.remark}</label>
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
                        {t.education.cancel}
                    </Button>
                    <Button
                        size="sm"
                        onClick={handleSubmit}
                        disabled={createEducationMutation.isPending}
                        className="h-7 px-3 text-xs !bg-blue-600 hover:!bg-blue-700 !text-white"
                    >
                        {createEducationMutation.isPending ? t.education.adding : t.education.add}
                    </Button>
                </div>
            </DialogContent>
        </Dialog>
    )
}
