import { useState, useEffect } from 'react'
import { useMutation, useQuery } from '@tanstack/react-query'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter, VisuallyHidden } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { toast } from '@/components/ui/use-toast'
import { createUnionMemberApi, getUnionMemberDetailApi, type EnrollmentMember, type CreateUnionMemberPayload } from './api'
import { useLanguage } from '@/shared/i18n/useLanguage'

interface EnrollUnionMemberDialogProps {
    open: boolean
    onOpenChange: (open: boolean) => void
    memberData: EnrollmentMember | null
    onSuccess: () => void
}

export default function EnrollUnionMemberDialog({
    open,
    onOpenChange,
    memberData,
    onSuccess
}: EnrollUnionMemberDialogProps) {
    const { t } = useLanguage()
    const [decidedNumber, setDecidedNumber] = useState('')
    const [dateJoinUnion, setDateJoinUnion] = useState(new Date().toISOString().split('T')[0])
    const [positionUnion, setPositionUnion] = useState('Đoàn Viên')
    const [remark, setRemark] = useState('')

    // Kiểm tra xem người này đã là đoàn viên chưa
    const { data: unionMemberCheck, isLoading: isChecking, refetch: checkMember } = useQuery({
        queryKey: ['check-union-member', memberData?.person_Serial_Key],
        queryFn: async () => {
            if (!memberData?.person_Serial_Key) return null
            try {
                const response = await getUnionMemberDetailApi(memberData.person_Serial_Key)
                return response.data
            } catch {
                return null
            }
        },
        enabled: false,
    })

    // Mutation để kết nạp đoàn viên
    const enrollMutation = useMutation({
        mutationFn: (payload: CreateUnionMemberPayload) => createUnionMemberApi(payload),
        onSuccess: (response) => {
            toast({
                title: t.enrollment.messages.success,
                description: response.data.messageVi || t.enrollment.messages.enrollSuccess,
                variant: 'success',
            })
            onSuccess()
            onOpenChange(false)
            resetForm()
        },
        onError: (error: any) => {
            toast({
                title: t.enrollment.messages.error,
                description: error.response?.data?.messageVi || t.enrollment.messages.enrollFailed,
                variant: 'destructive'
            })
        }
    })

    useEffect(() => {
        if (open && memberData) {
            console.log('Member data:', memberData)
            checkMember()
            resetForm()
        }
    }, [open, memberData])

    const resetForm = () => {
        setDecidedNumber('')
        setDateJoinUnion(new Date().toISOString().split('T')[0])
        setPositionUnion('Đoàn Viên')
        setRemark('')
    }

    const isFormChanged = decidedNumber.trim() !== '' || dateJoinUnion !== new Date().toISOString().split('T')[0] || positionUnion !== 'Đoàn Viên' || remark !== ''

    const handleSubmit = () => {
        if (!memberData) return

        if (!decidedNumber.trim()) {
            toast({
                title: t.enrollment.messages.error,
                description: t.enrollment.messages.missingDecision,
                variant: 'destructive'
            })
            return
        }

        const payload: CreateUnionMemberPayload = {
            person_Serial_Key: memberData.person_Serial_Key || memberData.person_ID || (memberData as any).personSerialKey,
            decided_Number: decidedNumber,
            date_Join_Union: new Date(dateJoinUnion).toISOString(),
            remark: remark,
            position_Union: positionUnion
        }

        console.log('Payload:', payload)
        enrollMutation.mutate(payload)
    }

    const handleCancel = () => {
        resetForm()
        onOpenChange(false)
    }

    const isAlreadyMember = unionMemberCheck?.success && unionMemberCheck?.data?.date_Join_Union

    return (
        <Dialog open={open} onOpenChange={(newOpen) => {
            if (!newOpen) {
                handleCancel()
            }
        }}>
            <style>{`input[list]::-webkit-calendar-picker-indicator { display: none; }`}</style>
            <DialogContent className="sm:max-w-md p-0 gap-0 border-0 shadow-lg rounded-lg overflow-hidden" aria-describedby={undefined}>
                <VisuallyHidden><DialogTitle>{t.enrollment.dialog.enrollTitle}</DialogTitle></VisuallyHidden>

                {/* Header - Compact */}
                <div className="flex items-center justify-between px-4 py-2.5 bg-red-600">
                    <span className="text-sm font-medium text-white">{t.enrollment.dialog.enrollTitle}</span>
                    <button onClick={handleCancel} className="text-white/80 hover:text-white text-lg leading-none">&times;</button>
                </div>

                {/* Content */}
                <div className="p-3 space-y-2.5">
                    {isChecking ? (
                        <div className="flex items-center justify-center py-6">
                            <span className="text-sm text-gray-600">{t.enrollment.dialog.checking}</span>
                        </div>
                    ) : isAlreadyMember ? (
                        <div className="py-4 text-center">
                            <p className="text-sm font-medium text-green-700">{t.enrollment.dialog.alreadyMember}</p>
                            <p className="text-xs text-gray-500 mt-2">
                                {t.enrollment.dialog.dateJoined}: {new Date(unionMemberCheck.data.date_Join_Union).toLocaleDateString('vi-VN')}
                            </p>
                            <p className="text-xs text-gray-500">
                                {t.enrollment.dialog.decisionNumber}: {unionMemberCheck.data.decided_Number}
                            </p>
                        </div>
                    ) : (
                        <>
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

                            {/* Enroll Form */}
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
                                    <input
                                        type="text"
                                        value={positionUnion}
                                        onChange={(e) => setPositionUnion(e.target.value)}
                                        list="positionList"
                                        placeholder={t.enrollment.placeholders.selectPosition}
                                        className="w-full px-2.5 py-1.5 text-sm border border-gray-300 rounded transition-colors focus:outline-none focus:ring-1 focus:ring-red-300 focus:border-red-400"
                                    />
                                    <datalist id="positionList">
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
                                        value={remark}
                                        onChange={(e) => setRemark(e.target.value)}
                                        placeholder={t.enrollment.placeholders.enterNote}
                                        className="w-full px-2.5 py-1.5 text-sm border border-gray-300 rounded transition-colors focus:outline-none focus:ring-1 focus:ring-red-300 focus:border-red-400"
                                    />
                                </div>
                            </div>
                        </>
                    )}
                </div>

                {/* Footer - Compact */}
                <div className="flex justify-end gap-2 px-3 py-2.5 bg-gray-50 border-t">
                    <Button
                        variant="ghost"
                        size="sm"
                        onClick={handleCancel}
                        disabled={enrollMutation.isPending}
                        className="h-7 px-3 text-xs"
                    >
                        {t.enrollment.buttons.cancel}
                    </Button>
                    {!isAlreadyMember && !isChecking && (
                        <Button
                            size="sm"
                            onClick={handleSubmit}
                            disabled={enrollMutation.isPending || !isFormChanged}
                            className={`h-7 px-3 text-xs !text-white ${enrollMutation.isPending || !isFormChanged ? '!bg-red-700' : '!bg-red-600 hover:!bg-red-700'}`}
                        >
                            {enrollMutation.isPending ? t.enrollment.buttons.processing : t.enrollment.buttons.enroll}
                        </Button>
                    )}
                </div>
            </DialogContent>
        </Dialog>
    )
}
