import { useState } from 'react'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter, VisuallyHidden } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { toast } from '@/components/ui/use-toast'
import { createUnionMemberApi, type EnrollmentMember, type CreateUnionMemberPayload } from './api'
import { Loader2, CheckCircle2, XCircle } from 'lucide-react'
import { useLanguage } from '@/shared/i18n/useLanguage'

interface BulkEnrollDialogProps {
    open: boolean
    onOpenChange: (open: boolean) => void
    members: EnrollmentMember[]
    onSuccess: () => void
}

export default function BulkEnrollDialog({
    open,
    onOpenChange,
    members,
    onSuccess
}: BulkEnrollDialogProps) {
    const { t } = useLanguage()
    const [decidedNumber, setDecidedNumber] = useState('')
    const [dateJoinUnion, setDateJoinUnion] = useState(new Date().toISOString().split('T')[0])
    const [positionUnion, setPositionUnion] = useState('NV')
    const [remark, setRemark] = useState('')
    const [isProcessing, setIsProcessing] = useState(false)
    const [progress, setProgress] = useState({ current: 0, total: 0, success: 0, failed: 0 })

    const resetForm = () => {
        setDecidedNumber('')
        setDateJoinUnion(new Date().toISOString().split('T')[0])
        setPositionUnion('NV')
        setRemark('')
        setProgress({ current: 0, total: 0, success: 0, failed: 0 })
    }

    const isFormChanged = decidedNumber.trim() !== '' || dateJoinUnion !== new Date().toISOString().split('T')[0] || positionUnion !== 'NV' || remark !== ''

    const handleSubmit = async () => {
        if (!decidedNumber.trim()) {
            toast({
                title: t.enrollment.messages.error,
                description: t.enrollment.messages.missingDecision,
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
            const payload: CreateUnionMemberPayload = {
                person_Serial_Key: member.person_Serial_Key,
                decided_Number: decidedNumber,
                date_Join_Union: new Date(dateJoinUnion).toISOString(),
                remark: remark,
                position_Union: positionUnion
            }

            try {
                await createUnionMemberApi(payload)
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
                description: t.enrollment.bulk.enrollSuccess.replace('{success}', String(successCount)).replace('{total}', String(members.length)),
                variant: failedCount > 0 ? 'default' : 'success'
            })
            onSuccess()
            onOpenChange(false)
            resetForm()
        } else {
            toast({
                title: t.enrollment.messages.error,
                description: t.enrollment.bulk.enrollFailed,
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
                <VisuallyHidden><DialogTitle>{t.enrollment.bulk.enrollTitle}</DialogTitle></VisuallyHidden>

                {/* Header - Compact */}
                <div className="flex items-center justify-between px-4 py-2.5 bg-red-600">
                    <span className="text-sm font-medium text-white">
                        {t.enrollment.bulk.enrollTitle} ({members.length} {t.enrollment.bulk.peopleSelected})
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
                                    {t.enrollment.bulk.enrollingText} <span className="font-bold">{members.length}</span> {t.enrollment.bulk.peopleSelected}
                                </p>
                            </div>

                            {/* Form Grid */}
                            <div className="grid grid-cols-2 gap-2.5">
                                <div>
                                    <label className="text-xs text-gray-600 mb-1 block">
                                        {t.enrollment.labels.decisionNumber} <span className="text-red-500">*</span>
                                    </label>
                                    <input
                                        type="text"
                                        value={decidedNumber}
                                        onChange={(e) => setDecidedNumber(e.target.value)}
                                        placeholder={t.enrollment.placeholders.enterDecision}
                                        className="w-full px-2.5 py-1.5 text-sm border border-gray-300 rounded transition-colors focus:outline-none focus:ring-1 focus:ring-red-300 focus:border-red-400"
                                    />
                                </div>
                                <div>
                                    <label className="text-xs text-gray-600 mb-1 block">
                                        {t.enrollment.labels.dateJoinUnion} <span className="text-red-500">*</span>
                                    </label>
                                    <input
                                        type="date"
                                        value={dateJoinUnion}
                                        onChange={(e) => setDateJoinUnion(e.target.value)}
                                        className="w-full px-2.5 py-1.5 text-sm border border-gray-300 rounded transition-colors focus:outline-none focus:ring-1 focus:ring-red-300 focus:border-red-400"
                                    />
                                </div>
                                <div>
                                    <label className="text-xs text-gray-600 mb-1 block">{t.enrollment.labels.unionPosition}</label>
                                    <select
                                        value={positionUnion}
                                        onChange={(e) => setPositionUnion(e.target.value)}
                                        className="w-full px-2.5 py-1.5 text-sm border border-gray-300 rounded transition-colors focus:outline-none focus:ring-1 focus:ring-red-300 focus:border-red-400 bg-white"
                                    >
                                        <option value="NV">{t.enrollment.bulk.employee}</option>
                                        <option value="TT">{t.enrollment.bulk.teamLeader}</option>
                                        <option value="TP">{t.enrollment.bulk.deputyLeader}</option>
                                        <option value="UV">{t.enrollment.bulk.member}</option>
                                    </select>
                                </div>
                                <div>
                                    <label className="text-xs text-gray-600 mb-1 block">{t.enrollment.labels.note}</label>
                                    <input
                                        type="text"
                                        value={remark}
                                        onChange={(e) => setRemark(e.target.value)}
                                        placeholder={t.enrollment.placeholders.enterNote}
                                        className="w-full px-2.5 py-1.5 text-sm border border-gray-300 rounded transition-colors focus:outline-none focus:ring-1 focus:ring-red-300 focus:border-red-400"
                                    />
                                </div>
                            </div>
                        </div>
                    )}
                </div>

                {/* Footer - Compact */}
                <div className="flex justify-end gap-2 px-3 py-2.5 bg-gray-50 border-t">
                    <Button
                        variant="ghost"
                        size="sm"
                        onClick={handleCancel}
                        disabled={isProcessing}
                        className="h-7 px-3 text-xs"
                    >
                        {t.enrollment.buttons.cancel}
                    </Button>
                    {!isProcessing && (
                        <Button
                            size="sm"
                            onClick={handleSubmit}
                            disabled={!isFormChanged}
                            className={`h-7 px-3 text-xs !text-white ${!isFormChanged ? '!bg-red-400' : '!bg-red-600 hover:!bg-red-700'}`}
                        >
                            {t.enrollment.bulk.enrollAll}
                        </Button>
                    )}
                </div>
            </DialogContent>
        </Dialog>
    )
}
