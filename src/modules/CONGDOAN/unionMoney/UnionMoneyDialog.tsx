import { useEffect, useState } from 'react'
import { Dialog, DialogContent, DialogTitle, VisuallyHidden } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { useLanguage } from '@/shared/i18n/useLanguage'

interface UnionMoneyDialogProps {
    open: boolean
    onOpenChange: (open: boolean) => void
    mode: 'add' | 'update'
    initialData: {
        money: number
        otherMoney: number
        personName?: string
        message?: string
    }
    onSubmit: (data: { money: string, otherMoney: string }) => void
    isLoading: boolean
}

export default function UnionMoneyDialog({
    open,
    onOpenChange,
    mode,
    initialData,
    onSubmit,
    isLoading
}: UnionMoneyDialogProps) {
    const { t } = useLanguage()
    const [money, setMoney] = useState('0')
    const [otherMoney, setOtherMoney] = useState('0')
    const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({})

    useEffect(() => {
        if (open) {
            setMoney(String(initialData.money || 0))
            setOtherMoney(String(initialData.otherMoney || 0))
            setFieldErrors({})
        }
    }, [open, initialData])

    const handleSubmit = () => {
        const errors: Record<string, string> = {}
        if (!money) errors.money = t.union.money.messages.enterUnionMoney
        if (!otherMoney) errors.otherMoney = t.union.money.messages.enterOtherMoney
        setFieldErrors(errors)

        if (Object.keys(errors).length === 0) {
            onSubmit({ money, otherMoney })
        }
    }

    const title = mode === 'add'
        ? t.union.money.dialog.addTitle
        : `${t.union.money.dialog.updateTitle} ${initialData.personName || ''}`

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="max-w-[400px] p-0 gap-0 border-0 shadow-lg rounded-lg overflow-hidden" aria-describedby={undefined} onInteractOutside={(e) => e.preventDefault()} onEscapeKeyDown={(e) => e.preventDefault()}>
                <VisuallyHidden><DialogTitle>{title}</DialogTitle></VisuallyHidden>
                {/* Header - Compact */}
                <div className="flex items-center justify-between px-4 py-2.5 bg-red-600">
                    <span className="text-sm font-medium text-white truncate max-w-[300px]" title={title}>{title}</span>
                    <button onClick={() => onOpenChange(false)} className="text-white/80 hover:text-white text-lg leading-none">&times;</button>
                </div>

                {/* Content */}
                <div className="p-3">
                    <div className="space-y-3">
                        {initialData.message && (
                            <div className={`p-2 rounded text-xs ${mode === 'add'
                                ? 'bg-green-50 text-green-800 border border-green-200'
                                : 'bg-red-50 text-red-800 border border-red-200'
                                }`}>
                                {initialData.message}
                            </div>
                        )}

                        <div>
                            <label className="text-xs font-semibold text-gray-700 block mb-1">{t.union.money.labels.unionMoney} <span className="text-red-500">*</span></label>
                            <input
                                type="number"
                                placeholder="0"
                                value={money}
                                onChange={(e) => {
                                    setMoney(e.target.value)
                                    if (fieldErrors.money) setFieldErrors({ ...fieldErrors, money: '' })
                                }}
                                className={`w-full px-2.5 py-1.5 border rounded text-xs transition-all focus:outline-none focus:ring-1 ${fieldErrors.money
                                    ? 'border-red-500 focus:ring-red-500 bg-red-50'
                                    : 'border-gray-300 focus:ring-red-300 focus:border-red-400'
                                    }`}
                            />
                            {fieldErrors.money && <p className="text-red-500 text-[10px] mt-0.5 ml-0.5">{fieldErrors.money}</p>}
                        </div>

                        <div>
                            <label className="text-xs font-semibold text-gray-700 block mb-1">{t.union.money.labels.otherMoney} <span className="text-red-500">*</span></label>
                            <input
                                type="number"
                                placeholder="0"
                                value={otherMoney}
                                onChange={(e) => {
                                    setOtherMoney(e.target.value)
                                    if (fieldErrors.otherMoney) setFieldErrors({ ...fieldErrors, otherMoney: '' })
                                }}
                                className={`w-full px-2.5 py-1.5 border rounded text-xs transition-all focus:outline-none focus:ring-1 ${fieldErrors.otherMoney
                                    ? 'border-red-500 focus:ring-red-500 bg-red-50'
                                    : 'border-gray-300 focus:ring-red-300 focus:border-red-400'
                                    }`}
                            />
                            {fieldErrors.otherMoney && <p className="text-red-500 text-[10px] mt-0.5 ml-0.5">{fieldErrors.otherMoney}</p>}
                        </div>
                    </div>
                </div>

                {/* Footer - Compact */}
                <div className="flex justify-end gap-2 px-3 py-2.5 bg-gray-50 border-t">
                    <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => onOpenChange(false)}
                        className="h-7 px-3 text-xs"
                        disabled={isLoading}
                    >
                        {t.union.common.cancel}
                    </Button>
                    <Button
                        size="sm"
                        onClick={handleSubmit}
                        disabled={isLoading}
                        className="h-7 px-3 text-xs !bg-red-600 hover:!bg-red-700 !text-white"
                    >
                        {isLoading ? t.union.common.processing : t.union.common.confirm}
                    </Button>
                </div>
            </DialogContent>
        </Dialog>
    )
}
