import { useState, useEffect } from 'react'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter, VisuallyHidden } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { toast } from '@/components/ui/use-toast'
import { updateUnionMemberApi, type EnrollmentMember, type UpdateUnionMemberPayload } from './api'
import { Loader2 } from 'lucide-react'
import { useLanguage } from '@/shared/i18n/useLanguage'

interface EditUnionMemberDialogProps {
    open: boolean
    onOpenChange: (open: boolean) => void
    memberData: EnrollmentMember | null
    onSuccess: (updatedMember?: any) => void
}

const formatDateForInput = (dateString: string | null | undefined): string => {
    if (!dateString) return ''
    try {
        let date: Date
        if (dateString.includes('/')) {
            const [day, month, year] = dateString.split(' ')[0].split('/')
            date = new Date(`${year}-${month}-${day}`)
        } else {
            date = new Date(dateString)
        }
        if (isNaN(date.getTime())) return ''
        return date.toISOString().split('T')[0]
    } catch {
        return ''
    }
}

export default function EditUnionMemberDialog({
    open,
    onOpenChange,
    memberData,
    onSuccess
}: EditUnionMemberDialogProps) {
    const { t } = useLanguage()
    const [isSubmitting, setIsSubmitting] = useState(false)
    const [initialFormData, setInitialFormData] = useState({
        decided_Number: '',
        date_Join_Union: '',
        position_Union: 'NV',
        remark: ''
    })
    const [formData, setFormData] = useState({
        decided_Number: '',
        date_Join_Union: '',
        position_Union: 'NV',
        remark: ''
    })

    useEffect(() => {
        if (open && memberData) {
            const data = {
                decided_Number: memberData.soQD || '',
                date_Join_Union: formatDateForInput(memberData.ngayVaoDoan),
                position_Union: memberData.chucVuCongDoan || 'NV',
                remark: memberData.lyDoChuaKetNap || ''
            }
            setInitialFormData(data)
            setFormData(data)
        }
    }, [open, memberData])

    const isFormChanged = JSON.stringify(formData) !== JSON.stringify(initialFormData)

    const handleSubmit = async () => {
        if (!memberData) return

        setIsSubmitting(true)
        try {
            const payload: UpdateUnionMemberPayload = {
                person_Serial_Key: memberData.person_Serial_Key || memberData.person_ID || (memberData as any).personSerialKey
            }

            if (formData.decided_Number) payload.decided_Number = formData.decided_Number
            if (formData.date_Join_Union) payload.date_Join_Union = new Date(formData.date_Join_Union).toISOString()
            if (formData.position_Union) payload.position_Union = formData.position_Union
            if (formData.remark) payload.remark = formData.remark

            console.log('Update payload:', payload)
            await updateUnionMemberApi(payload)
            const updatedMember = {
                ...memberData,
                soQD: formData.decided_Number,
                ngayVaoDoan: formData.date_Join_Union,
                chucVuCongDoan: formData.position_Union,
                lyDoChuaKetNap: formData.remark
            }

            toast({
                title: t.enrollment.messages.success,
                description: t.enrollment.messages.updateSuccess,
                variant: 'success'
            })
            onSuccess(updatedMember)
            onOpenChange(false)
        } catch (error: any) {
            toast({
                title: t.enrollment.messages.error,
                description: error.response?.data?.messageVi || t.enrollment.messages.updateFailed,
                variant: 'destructive'
            })
        } finally {
            setIsSubmitting(false)
        }
    }

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-md p-0 gap-0 border-0 shadow-lg rounded-lg overflow-hidden" aria-describedby={undefined}>
                <VisuallyHidden><DialogTitle>{t.enrollment.dialog.editTitle}</DialogTitle></VisuallyHidden>

                {/* Header - Compact */}
                <div className="flex items-center justify-between px-4 py-2.5 bg-red-600">
                    <span className="text-sm font-medium text-white">{t.enrollment.dialog.editTitle}</span>
                    <button onClick={() => onOpenChange(false)} className="text-white/80 hover:text-white text-lg leading-none">&times;</button>
                </div>

                {/* Content */}
                <div className="p-3 space-y-2.5">
                    {/* Employee Info */}
                    <div className="grid grid-cols-3 gap-2.5">
                        <div className="col-span-1">
                            <label className="text-xs text-gray-600 mb-1 block">{t.enrollment.labels.employeeId}</label>
                            <input
                                type="text"
                                value={memberData?.person_ID || ''}
                                disabled
                                className="w-full px-2.5 py-1.5 text-sm border border-gray-200 rounded bg-gray-50 text-gray-500"
                            />
                        </div>
                        <div className="col-span-2">
                            <label className="text-xs text-gray-600 mb-1 block">{t.enrollment.labels.fullName}</label>
                            <input
                                type="text"
                                value={memberData?.person_Name || ''}
                                disabled
                                className="w-full px-2.5 py-1.5 text-sm border border-gray-200 rounded bg-gray-50 text-gray-500"
                            />
                        </div>
                        <div className="col-span-3">
                            <label className="text-xs text-gray-600 mb-1 block">{t.enrollment.labels.department}</label>
                            <input
                                type="text"
                                value={memberData?.department_Current || ''}
                                disabled
                                className="w-full px-2.5 py-1.5 text-sm border border-gray-200 rounded bg-gray-50 text-gray-500"
                            />
                        </div>
                    </div>

                    {/* Divider */}
                    <div className="border-t border-gray-100 my-1"></div>

                    {/* Union Info Form */}
                    <div className="grid grid-cols-2 gap-2.5">
                        <div>
                            <label className="text-xs text-gray-600 mb-1 block">{t.enrollment.labels.decisionNumber}</label>
                            <input
                                type="text"
                                value={formData.decided_Number}
                                onChange={(e) => setFormData({ ...formData, decided_Number: e.target.value })}
                                className="w-full px-2.5 py-1.5 text-sm border border-gray-300 rounded transition-colors focus:outline-none focus:ring-1 focus:ring-red-300 focus:border-red-400"
                            />
                        </div>
                        <div>
                            <label className="text-xs text-gray-600 mb-1 block">{t.enrollment.labels.dateJoinUnion}</label>
                            <input
                                type="date"
                                value={formData.date_Join_Union}
                                onChange={(e) => setFormData({ ...formData, date_Join_Union: e.target.value })}
                                className="w-full px-2.5 py-1.5 text-sm border border-gray-300 rounded transition-colors focus:outline-none focus:ring-1 focus:ring-red-300 focus:border-red-400"
                            />
                        </div>
                        <div>
                            <label className="text-xs text-gray-600 mb-1 block">{t.enrollment.labels.unionPosition}</label>
                            <input
                                type="text"
                                value={formData.position_Union}
                                onChange={(e) => setFormData({ ...formData, position_Union: e.target.value })}
                                list="positionList2"
                                placeholder={t.enrollment.placeholders.selectPosition}
                                className="w-full px-2.5 py-1.5 text-sm border border-gray-300 rounded transition-colors focus:outline-none focus:ring-1 focus:ring-red-300 focus:border-red-400"
                            />
                            <datalist id="positionList2">
                                <option value="Đoàn Viên" />
                                <option value="KT.CĐCS" />
                                <option value="PCT CĐCS" />
                                <option value="Thủ quỹ CĐCS" />
                                <option value="Tổ Trưởng" />
                                <option value="UV BCH" />
                                <option value="UV UBKT" />
                                <option value="UV.BCH" />
                                <option value="UV.BCHCĐCS" />
                                <option value="UV.UBKT" />
                            </datalist>
                        </div>
                        <div>
                            <label className="text-xs text-gray-600 mb-1 block">{t.enrollment.labels.note}</label>
                            <input
                                type="text"
                                value={formData.remark}
                                onChange={(e) => setFormData({ ...formData, remark: e.target.value })}
                                className="w-full px-2.5 py-1.5 text-sm border border-gray-300 rounded transition-colors focus:outline-none focus:ring-1 focus:ring-red-300 focus:border-red-400"
                            />
                        </div>
                    </div>
                </div>

                {/* Footer - Compact */}
                <div className="flex justify-end gap-2 px-3 py-2.5 bg-gray-50 border-t">
                    <Button variant="ghost" size="sm" onClick={() => onOpenChange(false)} disabled={isSubmitting} className="h-7 px-3 text-xs">
                        {t.enrollment.buttons.cancel}
                    </Button>
                    <Button
                        size="sm"
                        onClick={handleSubmit}
                        disabled={isSubmitting || !isFormChanged}
                        className={`h-7 px-3 text-xs !text-white ${isSubmitting || !isFormChanged ? '!bg-red-400' : '!bg-red-600 hover:!bg-red-700'}`}
                    >
                        {isSubmitting ? (
                            <><Loader2 className="w-3 h-3 mr-1 animate-spin" /> {t.enrollment.buttons.saving}</>
                        ) : t.enrollment.buttons.saveChanges}
                    </Button>
                </div>
            </DialogContent>
        </Dialog>
    )
}
