import { useEffect } from 'react'
import { Form, InputNumber, App } from 'antd'
import { useLanguage } from '@/shared/i18n/useLanguage'
import CDDrawer from '../shared/CDDrawer'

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
    const [form] = Form.useForm()

    useEffect(() => {
        if (open) {
            form.setFieldsValue({
                money: initialData.money || 0,
                otherMoney: initialData.otherMoney || 0
            })
        }
    }, [open, initialData, form])

    const handleSubmit = () => {
        form.validateFields().then((values) => {
            onSubmit({ money: String(values.money || 0), otherMoney: String(values.otherMoney || 0) })
        })
    }

    const title = mode === 'add'
        ? t.union.money.dialog.addTitle
        : `${t.union.money.dialog.updateTitle} ${initialData.personName || ''}`

    return (
        <CDDrawer
            open={open}
            onClose={() => onOpenChange(false)}
            title={title}
            cancelText={t.union.common.cancel}
            submitText={isLoading ? t.union.common.processing : t.union.common.confirm}
            loading={isLoading}
            onSubmit={handleSubmit}
            width={400}
        >
            <Form
                form={form}
                layout="vertical"
                className="cd-drawer-form"
                requiredMark={false}
            >
                {initialData.message && (
                    <div className="mb-4 text-[13px] text-gray-500 leading-relaxed">
                        {initialData.message}
                    </div>
                )}

                <div className="space-y-4">
                    <Form.Item
                        name="money"
                        label={<span className="text-[12px] font-semibold text-gray-600">{t.union.money.labels.unionMoney} <span className="text-red-500">*</span></span>}
                        rules={[{ required: true, message: t.union.money.messages.enterUnionMoney }]}
                    >
                        <InputNumber
                            placeholder="0"
                            className="w-full h-9 text-[13px]"
                            formatter={(value) => `${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
                            parser={(value) => value?.replace(/,/g, '') as any}
                            min={0}
                            controls={false}
                        />
                    </Form.Item>

                    <Form.Item
                        name="otherMoney"
                        label={<span className="text-[12px] font-semibold text-gray-600">{t.union.money.labels.otherMoney} <span className="text-red-500">*</span></span>}
                        rules={[{ required: true, message: t.union.money.messages.enterOtherMoney }]}
                    >
                        <InputNumber
                            placeholder="0"
                            className="w-full h-9 text-[13px]"
                            formatter={(value) => `${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
                            parser={(value) => value?.replace(/,/g, '') as any}
                            min={0}
                            controls={false}
                        />
                    </Form.Item>
                </div>
            </Form>
        </CDDrawer>
    )
}

