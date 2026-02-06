import { useState, useEffect } from 'react'
import { Dialog, DialogContent, DialogTitle, VisuallyHidden } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { toast } from '@/components/ui/use-toast'
import { getUnionMemberDetailApi, createUnionMemberApi, type CreateUnionMemberPayload } from './api'
import { Loader2, Upload, CheckCircle, XCircle, Clock, X, Users } from 'lucide-react'
import { useLanguage } from '@/shared/i18n/useLanguage'

interface BulkImportDialogProps {
    open: boolean
    onOpenChange: (open: boolean) => void
    onSuccess: () => void
}

interface CardStatus {
    cardNumber: string
    status: 'pending' | 'enrolled' | 'not_found'
    personId?: string
    personName?: string
}

export default function BulkImportDialog({
    open,
    onOpenChange,
    onSuccess
}: BulkImportDialogProps) {
    const { t } = useLanguage()
    const [cardInput, setCardInput] = useState('')
    const [cardStatuses, setCardStatuses] = useState<CardStatus[]>([])
    const [isChecking, setIsChecking] = useState(false)
    const [isEnrolling, setIsEnrolling] = useState(false)
    const [showForm, setShowForm] = useState(false)
    const [formData, setFormData] = useState({
        decided_Number: '',
        date_Join_Union: '',
        position_Union: 'Đoàn Viên'
    })

    useEffect(() => {
        if (open) {
            const today = new Date().toISOString().split('T')[0]
            setCardInput('')
            setCardStatuses([])
            setShowForm(false)
            setFormData({
                decided_Number: '',
                date_Join_Union: today,
                position_Union: 'Đoàn Viên'
            })
        }
    }, [open])

    const handleCheckCards = async () => {
        const cards = cardInput
            .split('\n')
            .map(c => c.trim())
            .filter(c => c.length > 0)

        if (cards.length === 0) {
            toast({ title: t.enrollment.messages.error, description: t.enrollment.bulk.inputAtLeastOne, variant: 'destructive' })
            return
        }

        setIsChecking(true)
        try {
            const statuses: CardStatus[] = []
            for (const card of cards) {
                try {
                    await getUnionMemberDetailApi(card)
                    statuses.push({ cardNumber: card, status: 'enrolled' })
                } catch (error: any) {
                    statuses.push({
                        cardNumber: card,
                        status: error.response?.status === 404 ? 'pending' : 'not_found'
                    })
                }
            }
            setCardStatuses(statuses)
            setShowForm(true)
        } catch {
            toast({ title: t.enrollment.messages.error, description: t.enrollment.bulk.checkFailed, variant: 'destructive' })
        } finally {
            setIsChecking(false)
        }
    }

    const handleEnroll = async () => {
        const pendingCards = cardStatuses.filter(s => s.status === 'pending')
        if (pendingCards.length === 0) {
            toast({ title: t.enrollment.messages.confirm, description: t.enrollment.bulk.noCardToEnroll })
            return
        }

        setIsEnrolling(true)
        let successCount = 0
        try {
            for (const card of pendingCards) {
                try {
                    const payload: CreateUnionMemberPayload = {
                        person_Serial_Key: card.cardNumber,
                        decided_Number: formData.decided_Number,
                        date_Join_Union: new Date(formData.date_Join_Union).toISOString(),
                        remark: '',
                        position_Union: formData.position_Union
                    }
                    await createUnionMemberApi(payload)
                    successCount++
                    setCardStatuses(prev => prev.map(s =>
                        s.cardNumber === card.cardNumber ? { ...s, status: 'enrolled' } : s
                    ))
                } catch { /* Continue */ }
            }
            if (successCount > 0) {
                toast({ title: t.enrollment.messages.success, description: t.enrollment.messages.deleteSuccess.replace('{success}', String(successCount)), variant: 'success' })
                onSuccess()
                onOpenChange(false)
            }
        } catch (error: any) {
            toast({ title: t.enrollment.messages.error, description: error.response?.data?.messageVi || t.enrollment.messages.enrollFailed, variant: 'destructive' })
        } finally {
            setIsEnrolling(false)
        }
    }

    const pendingCount = cardStatuses.filter(s => s.status === 'pending').length
    const enrolledCount = cardStatuses.filter(s => s.status === 'enrolled').length
    const notFoundCount = cardStatuses.filter(s => s.status === 'not_found').length

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-lg p-0 gap-0 border-0 shadow-xl rounded-lg overflow-hidden" aria-describedby={undefined}>
                <VisuallyHidden><DialogTitle>{t.enrollment.bulk.importTitle}</DialogTitle></VisuallyHidden>

                {/* Header - Compact */}
                <div className="flex items-center justify-between px-4 py-2.5 bg-red-600">
                    <div className="flex items-center gap-2">
                        <div className="w-6 h-6 rounded-full bg-white/20 flex items-center justify-center">
                            <Users className="w-3.5 h-3.5 text-white" />
                        </div>
                        <span className="text-sm font-medium text-white">{t.enrollment.bulk.importTitle}</span>
                    </div>
                    <button onClick={() => onOpenChange(false)} className="text-white/80 hover:text-white text-lg leading-none">&times;</button>
                </div>

                {/* Content */}
                <div className="p-3 space-y-2.5 max-h-[60vh] overflow-y-auto">
                    {/* Input section */}
                    <div>
                        <label className="text-xs font-medium text-gray-600 mb-1 block">{t.enrollment.bulk.inputCardLabel}</label>
                        <textarea
                            value={cardInput}
                            onChange={(e) => setCardInput(e.target.value)}
                            placeholder={t.enrollment.placeholders.pasteCardList}
                            className="w-full px-2.5 py-2 border border-gray-300 rounded text-xs h-20 font-mono resize-none focus:outline-none focus:ring-1 focus:ring-red-300 focus:border-red-400"
                        />
                        <div className="flex justify-start mt-2">
                            <Button
                                onClick={handleCheckCards}
                                disabled={isChecking || !cardInput.trim()}
                                size="sm"
                                className="!bg-red-600 hover:!bg-red-700 !text-white text-xs h-7 px-3"
                            >
                                {isChecking ? (
                                    <><Loader2 className="w-3 h-3 mr-1.5 animate-spin" />{t.enrollment.bulk.checking}</>
                                ) : (
                                    <><Upload className="w-3 h-3 mr-1.5" />{t.enrollment.bulk.checkCards}</>
                                )}
                            </Button>
                        </div>
                    </div>

                    {/* Results section */}
                    {cardStatuses.length > 0 && (
                        <>
                            {/* Summary badges */}
                            <div className="flex gap-2">
                                <div className="flex-1 px-2.5 py-1.5 bg-amber-50 border border-amber-200 rounded flex items-center gap-1.5">
                                    <Clock className="w-3.5 h-3.5 text-amber-600" />
                                    <span className="text-xs font-medium text-amber-700">{t.enrollment.bulk.pendingEnroll} {pendingCount}</span>
                                </div>
                                <div className="flex-1 px-2.5 py-1.5 bg-green-50 border border-green-200 rounded flex items-center gap-1.5">
                                    <CheckCircle className="w-3.5 h-3.5 text-green-600" />
                                    <span className="text-xs font-medium text-green-700">{t.enrollment.bulk.alreadyEnrolled} {enrolledCount}</span>
                                </div>
                                {notFoundCount > 0 && (
                                    <div className="flex-1 px-2.5 py-1.5 bg-gray-50 border border-gray-200 rounded flex items-center gap-1.5">
                                        <XCircle className="w-3.5 h-3.5 text-gray-500" />
                                        <span className="text-xs font-medium text-gray-600">{t.enrollment.bulk.notFound} {notFoundCount}</span>
                                    </div>
                                )}
                            </div>

                            {/* Card list */}
                            <div className="max-h-32 overflow-y-auto border border-gray-200 rounded divide-y divide-gray-100">
                                {cardStatuses.map((card, idx) => (
                                    <div
                                        key={idx}
                                        className={`px-3 py-1.5 flex justify-between items-center text-xs ${card.status === 'enrolled' ? 'bg-green-50' :
                                            card.status === 'not_found' ? 'bg-gray-50' : 'bg-amber-50'
                                            }`}
                                    >
                                        <span className="font-mono font-medium text-gray-700">{card.cardNumber}</span>
                                        <span className={`text-[10px] flex items-center gap-1 ${card.status === 'enrolled' ? 'text-green-600' :
                                            card.status === 'not_found' ? 'text-gray-500' : 'text-amber-600'
                                            }`}>
                                            {card.status === 'enrolled' && <><CheckCircle className="w-3 h-3" />{t.enrollment.bulk.enrolled}</>}
                                            {card.status === 'not_found' && <><XCircle className="w-3 h-3" />{t.enrollment.bulk.notFoundStatus}</>}
                                            {card.status === 'pending' && <><Clock className="w-3 h-3" />{t.enrollment.bulk.pending}</>}
                                        </span>
                                    </div>
                                ))}
                            </div>

                            {/* Form section */}
                            {showForm && pendingCount > 0 && (
                                <div className="bg-red-50/50 border border-red-100 rounded p-3">
                                    <h3 className="text-xs font-semibold text-red-700 mb-2">{t.enrollment.dialog.enrollInfo}</h3>
                                    <div className="grid grid-cols-3 gap-2.5">
                                        <div>
                                            <label className="text-[10px] font-medium text-gray-600 mb-0.5 block">{t.enrollment.labels.decisionNumber}</label>
                                            <input
                                                type="text"
                                                value={formData.decided_Number}
                                                onChange={(e) => setFormData({ ...formData, decided_Number: e.target.value })}
                                                className="w-full px-2 py-1.5 border border-gray-300 rounded text-xs focus:outline-none focus:ring-1 focus:ring-red-300 focus:border-red-400"
                                            />
                                        </div>
                                        <div>
                                            <label className="text-[10px] font-medium text-gray-600 mb-0.5 block">{t.enrollment.labels.dateJoinUnion}</label>
                                            <input
                                                type="date"
                                                value={formData.date_Join_Union}
                                                onChange={(e) => setFormData({ ...formData, date_Join_Union: e.target.value })}
                                                className="w-full px-2 py-1.5 border border-gray-300 rounded text-xs focus:outline-none focus:ring-1 focus:ring-red-300 focus:border-red-400"
                                            />
                                        </div>
                                        <div>
                                            <label className="text-[10px] font-medium text-gray-600 mb-0.5 block">{t.enrollment.labels.unionPosition}</label>
                                            <input
                                                type="text"
                                                value={formData.position_Union}
                                                onChange={(e) => setFormData({ ...formData, position_Union: e.target.value })}
                                                list="positionList3"
                                                className="w-full px-2 py-1.5 border border-gray-300 rounded text-xs focus:outline-none focus:ring-1 focus:ring-red-300 focus:border-red-400"
                                            />
                                            <datalist id="positionList3">
                                                <option value="Đoàn Viên" />
                                                <option value="KT.CĐCS" />
                                                <option value="PCT CĐCS" />
                                                <option value="Thủ quỹ CĐCS" />
                                                <option value="Tổ Trưởng" />
                                                <option value="UV BCH" />
                                                <option value="UV UBKT" />
                                            </datalist>
                                        </div>
                                    </div>
                                </div>
                            )}
                        </>
                    )}
                </div>

                {/* Footer - Compact */}
                <div className="flex justify-end gap-2 px-3 py-2.5 bg-gray-50 border-t border-gray-100">
                    <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => onOpenChange(false)}
                        disabled={isEnrolling}
                        className="h-7 px-3 text-xs text-gray-600 hover:text-gray-800"
                    >
                        {t.enrollment.buttons.cancel}
                    </Button>
                    <Button
                        size="sm"
                        onClick={handleEnroll}
                        disabled={isEnrolling || pendingCount === 0}
                        className={`h-7 px-3 text-xs !text-white ${isEnrolling || pendingCount === 0 ? '!bg-red-400' : '!bg-red-600 hover:!bg-red-700'}`}
                    >
                        {isEnrolling ? (
                            <><Loader2 className="w-3 h-3 mr-1.5 animate-spin" />{t.enrollment.bulk.enrolling}</>
                        ) : (
                            <><CheckCircle className="w-3 h-3 mr-1.5" />{t.enrollment.buttons.enroll} ({pendingCount})</>
                        )}
                    </Button>
                </div>
            </DialogContent>
        </Dialog>
    )
}
