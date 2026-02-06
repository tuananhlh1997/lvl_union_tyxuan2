import { useState } from 'react'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter, VisuallyHidden } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { toast } from '@/components/ui/use-toast'
import { updateUnionMemberApi, type EnrollmentMember, type UpdateUnionMemberPayload } from './api'
import { Loader2, CheckCircle2, XCircle } from 'lucide-react'
import { useLanguage } from '@/shared/i18n/useLanguage'

interface BulkEditDialogProps {
    open: boolean
    onOpenChange: (open: boolean) => void
    members: EnrollmentMember[]
    onSuccess: () => void
}

export default function BulkEditDialog({
    open,
    onOpenChange,
    members,
    onSuccess
}: BulkEditDialogProps) {
    const { t } = useLanguage()
    const [isProcessing, setIsProcessing] = useState(false)
    const [progress, setProgress] = useState({ current: 0, total: 0, success: 0, failed: 0 })

    // Các fields có thể cập nhật hàng loạt
    const [formData, setFormData] = useState({
        position_Union: '',
        appoiment_Date: '',
        political_Level: '',
        remark: ''
    })

    // Track which fields to update
    const [fieldsToUpdate, setFieldsToUpdate] = useState({
        position_Union: false,
        appoiment_Date: false,
        political_Level: false,
        remark: false
    })

    const resetForm = () => {
        setFormData({
            position_Union: '',
            appoiment_Date: '',
            political_Level: '',
            remark: ''
        })
        setFieldsToUpdate({
            position_Union: false,
            appoiment_Date: false,
            political_Level: false,
            remark: false
        })
        setProgress({ current: 0, total: 0, success: 0, failed: 0 })
    }

    const isFormChanged = Object.values(fieldsToUpdate).some(v => v)

    const handleSubmit = async () => {
        const hasFieldsToUpdate = Object.values(fieldsToUpdate).some(v => v)
        if (!hasFieldsToUpdate) {
            toast({
                title: t.enrollment.messages.error,
                description: t.enrollment.bulk.selectField,
                variant: 'destructive'
            })
            return
        }

        setIsProcessing(true)
        setProgress({ current: 0, total: members.length, success: 0, failed: 0 })

        let successCount = 0
        let failedCount = 0

        for (let i = 0; i < members.length; i++) {
            const member = members[i]
            const payload: UpdateUnionMemberPayload = {
                person_Serial_Key: member.person_Serial_Key,
            }

            // Only include selected fields
            if (fieldsToUpdate.position_Union && formData.position_Union) {
                payload.position_Union = formData.position_Union
            }
            if (fieldsToUpdate.appoiment_Date && formData.appoiment_Date) {
                payload.appoiment_Date = new Date(formData.appoiment_Date).toISOString()
            }
            if (fieldsToUpdate.political_Level) {
                payload.political_Level = formData.political_Level
            }
            if (fieldsToUpdate.remark) {
                payload.remark = formData.remark
            }

            try {
                await updateUnionMemberApi(payload)
                successCount++
            } catch (error) {
                failedCount++
            }

            setProgress({
                current: i + 1,
                total: members.length,
                success: successCount,
                failed: failedCount
            })
        }

        setIsProcessing(false)

        if (successCount > 0) {
            toast({
                title: t.enrollment.bulk.completed,
                description: t.enrollment.bulk.updateSuccess.replace('{success}', String(successCount)).replace('{total}', String(members.length)),
                variant: failedCount > 0 ? 'default' : 'success'
            })
            onSuccess()
            onOpenChange(false)
            resetForm()
        } else {
            toast({
                title: t.enrollment.messages.error,
                description: t.enrollment.bulk.updateFailed,
                variant: 'destructive'
            })
        }
    }

    const handleCancel = () => {
        if (isProcessing) return
        resetForm()
        onOpenChange(false)
    }

    return (
        <Dialog open={open} onOpenChange={(newOpen) => {
            if (!newOpen && !isProcessing) {
                handleCancel()
            }
        }}>
            <DialogContent className="sm:max-w-md p-0 gap-0 border-0 shadow-lg rounded-lg overflow-hidden" aria-describedby={undefined}>
                <VisuallyHidden><DialogTitle>{t.enrollment.bulk.editTitle}</DialogTitle></VisuallyHidden>

                {/* Header - Compact */}
                <div className="flex items-center justify-between px-4 py-2.5 bg-red-600">
                    <span className="text-sm font-medium text-white">
                        {t.enrollment.bulk.editTitle} ({members.length} {t.enrollment.bulk.peopleSelected})
                    </span>
                    <button onClick={handleCancel} className="text-white/80 hover:text-white text-lg leading-none">&times;</button>
                </div>

                {/* Content */}
                <div className="p-3 space-y-2.5">
                    {isProcessing ? (
                        <div className="py-4 px-2">
                            <div className="flex items-center justify-center gap-2 mb-3">
                                <Loader2 className="w-5 h-5 animate-spin text-red-600" />
                                <span className="text-sm font-medium text-gray-700">
                                    {t.enrollment.bulk.processing} {progress.current}/{progress.total}...
                                </span>
                            </div>
                            <div className="w-full bg-gray-200 rounded-full h-2 mb-3">
                                <div
                                    className="bg-red-600 h-2 rounded-full transition-all duration-300"
                                    style={{ width: `${(progress.current / progress.total) * 100}%` }}
                                />
                            </div>
                            <div className="flex justify-center gap-6 text-xs">
                                <span className="flex items-center gap-1.5 text-green-600 font-medium">
                                    <CheckCircle2 className="w-3.5 h-3.5" />
                                    {t.enrollment.bulk.success} {progress.success}
                                </span>
                                <span className="flex items-center gap-1.5 text-red-600 font-medium">
                                    <XCircle className="w-3.5 h-3.5" />
                                    {t.enrollment.bulk.failed} {progress.failed}
                                </span>
                            </div>
                        </div>
                    ) : (
                        <div className="space-y-3">
                            {/* Summary Box */}
                            <div className="bg-red-50 border border-red-100 rounded px-3 py-2 text-center">
                                <p className="text-xs text-red-800">
                                    {t.enrollment.bulk.editDescription} <span className="font-bold">{members.length}</span> {t.enrollment.bulk.peopleSelected}
                                </p>
                            </div>

                            <div className="grid grid-cols-1 gap-2.5">
                                {/* Chức vụ CĐ */}
                                <div className="flex items-center gap-3">
                                    <input type="checkbox" id="check_position"
                                        checked={fieldsToUpdate.position_Union}
                                        onChange={(e) => setFieldsToUpdate({ ...fieldsToUpdate, position_Union: e.target.checked })}
                                        className="w-4 h-4 text-red-600 rounded border-gray-300 focus:ring-red-500" />
                                    <label htmlFor="check_position" className="text-xs font-semibold w-28 text-gray-700">{t.enrollment.labels.unionPosition}</label>
                                    <select value={formData.position_Union}
                                        onChange={(e) => setFormData({ ...formData, position_Union: e.target.value })}
                                        disabled={!fieldsToUpdate.position_Union}
                                        className="flex-1 px-2.5 py-1.5 text-sm border border-gray-300 rounded transition-colors focus:outline-none focus:ring-1 focus:ring-red-300 focus:border-red-400 bg-white disabled:bg-gray-50 disabled:text-gray-400">
                                        <option value="">{t.enrollment.bulk.select}</option>
                                        <option value="NV">{t.enrollment.bulk.employee}</option>
                                        <option value="TT">{t.enrollment.bulk.teamLeader}</option>
                                        <option value="TP">{t.enrollment.bulk.deputyLeader}</option>
                                        <option value="UV">{t.enrollment.bulk.member}</option>
                                    </select>
                                </div>

                                {/* Ngày bổ nhiệm */}
                                <div className="flex items-center gap-3">
                                    <input type="checkbox" id="check_appoiment"
                                        checked={fieldsToUpdate.appoiment_Date}
                                        onChange={(e) => setFieldsToUpdate({ ...fieldsToUpdate, appoiment_Date: e.target.checked })}
                                        className="w-4 h-4 text-red-600 rounded border-gray-300 focus:ring-red-500" />
                                    <label htmlFor="check_appoiment" className="text-xs font-semibold w-28 text-gray-700">{t.enrollment.labels.appointmentDate}</label>
                                    <input type="date" value={formData.appoiment_Date}
                                        onChange={(e) => setFormData({ ...formData, appoiment_Date: e.target.value })}
                                        disabled={!fieldsToUpdate.appoiment_Date}
                                        className="flex-1 px-2.5 py-1.5 text-sm border border-gray-300 rounded transition-colors focus:outline-none focus:ring-1 focus:ring-red-300 focus:border-red-400 disabled:bg-gray-50 disabled:text-gray-400" />
                                </div>

                                {/* Trình độ chính trị */}
                                <div className="flex items-center gap-3">
                                    <input type="checkbox" id="check_political"
                                        checked={fieldsToUpdate.political_Level}
                                        onChange={(e) => setFieldsToUpdate({ ...fieldsToUpdate, political_Level: e.target.checked })}
                                        className="w-4 h-4 text-red-600 rounded border-gray-300 focus:ring-red-500" />
                                    <label htmlFor="check_political" className="text-xs font-semibold w-28 text-gray-700">{t.enrollment.labels.politicalLevel}</label>
                                    <input type="text" value={formData.political_Level}
                                        onChange={(e) => setFormData({ ...formData, political_Level: e.target.value })}
                                        disabled={!fieldsToUpdate.political_Level}
                                        placeholder={t.enrollment.placeholders.enterLevel}
                                        className="flex-1 px-2.5 py-1.5 text-sm border border-gray-300 rounded transition-colors focus:outline-none focus:ring-1 focus:ring-red-300 focus:border-red-400 disabled:bg-gray-50 disabled:text-gray-400" />
                                </div>

                                {/* Ghi chú */}
                                <div className="flex items-center gap-3">
                                    <input type="checkbox" id="check_remark"
                                        checked={fieldsToUpdate.remark}
                                        onChange={(e) => setFieldsToUpdate({ ...fieldsToUpdate, remark: e.target.checked })}
                                        className="w-4 h-4 text-red-600 rounded border-gray-300 focus:ring-red-500" />
                                    <label htmlFor="check_remark" className="text-xs font-semibold w-28 text-gray-700">{t.enrollment.labels.note}</label>
                                    <input type="text" value={formData.remark}
                                        onChange={(e) => setFormData({ ...formData, remark: e.target.value })}
                                        disabled={!fieldsToUpdate.remark}
                                        placeholder={t.enrollment.placeholders.enterNote}
                                        className="flex-1 px-2.5 py-1.5 text-sm border border-gray-300 rounded transition-colors focus:outline-none focus:ring-1 focus:ring-red-300 focus:border-red-400 disabled:bg-gray-50 disabled:text-gray-400" />
                                </div>
                            </div>
                        </div>
                    )}
                </div>

                {/* Footer - Compact */}
                <div className="flex justify-end gap-2 px-3 py-2.5 bg-gray-50 border-t">
                    <Button variant="ghost" size="sm" onClick={handleCancel} disabled={isProcessing} className="h-7 px-3 text-xs">
                        {t.enrollment.buttons.cancel}
                    </Button>
                    {!isProcessing && (
                        <Button size="sm" onClick={handleSubmit} disabled={!isFormChanged} className={`h-7 px-3 text-xs !text-white ${!isFormChanged ? '!bg-red-400' : '!bg-red-600 hover:!bg-red-700'}`}>
                            {t.enrollment.bulk.updateAll}
                        </Button>
                    )}
                </div>
            </DialogContent>
        </Dialog>
    )
}
