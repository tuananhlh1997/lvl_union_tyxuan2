import { useState, useEffect } from 'react'
import { Form, Input, Button, App, Progress, Divider, Select } from 'antd'
import { createUnionMemberApi, type EnrollmentMember, type CreateUnionMemberPayload } from './api'
import { Loader2, CheckCircle2, XCircle, Users } from 'lucide-react'
import { useLanguage } from '@/shared/i18n/useLanguage'
import CDDrawer from '../shared/CDDrawer'
import dayjs from 'dayjs'

const THEME_COLOR = '#1677ff'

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
  const { message } = App.useApp()
  const [form] = Form.useForm()
  
  const [isProcessing, setIsProcessing] = useState(false)
  const [progress, setProgress] = useState({ current: 0, total: 0, success: 0, failed: 0 })

  useEffect(() => {
    if (open) {
      form.setFieldsValue({
        dateJoinUnion: dayjs().format('YYYY-MM-DD'),
        positionUnion: 'Đoàn Viên',
        remark: ''
      })
      setProgress({ current: 0, total: members.length, success: 0, failed: 0 })
    }
  }, [open, members, form])

  const handleClose = () => {
    if (isProcessing) return
    onOpenChange(false)
  }

  const handleSubmit = async () => {
    try {
      const values = await form.validateFields()
      setIsProcessing(true)
      setProgress({ current: 0, total: members.length, success: 0, failed: 0 })

      let successCount = 0
      let failedCount = 0

      for (let i = 0; i < members.length; i++) {
        const member = members[i]
        const payload: CreateUnionMemberPayload = {
          personSerialKey: member.personSerialKey || member.personId,
          decidedNumber: values.decidedNumber,
          dateJoinUnion: new Date(values.dateJoinUnion).toISOString().split('.')[0] + 'Z',
          remark: values.remark || '',
          positionUnion: values.positionUnion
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
        message.success(
          t.enrollment.bulk.enrollSuccess
            .replace('{success}', String(successCount))
            .replace('{total}', String(members.length))
        )
        onSuccess()
        setTimeout(() => handleClose(), 1500)
      } else {
        message.error(t.enrollment.bulk.enrollFailed)
      }
    } catch (_) {}
  }

  return (
    <CDDrawer
      open={open}
      onClose={handleClose}
      title={t.enrollment.bulk.enrollTitle}
      width={480}
      cancelText={t.enrollment.buttons.cancel}
      submitText={t.enrollment.bulk.enrollAll}
      loading={isProcessing}
      onSubmit={handleSubmit}
      hideSubmit={isProcessing}
    >
      {isProcessing ? (
        <div className="py-12 flex flex-col items-center justify-center animate-in fade-in duration-500">
          <div className="relative mb-8">
            <Progress
              type="circle"
              percent={Math.round((progress.current / progress.total) * 100)}
              strokeColor={THEME_COLOR}
              width={120}
              strokeWidth={8}
            />
            <div className="absolute inset-0 flex items-center justify-center">
               <Loader2 className="w-6 h-6 animate-spin text-blue-200" />
            </div>
          </div>
          
          <h4 className="text-[16px] font-bold text-gray-800 mb-2">
            Đang xử lý {progress.current}/{progress.total}
          </h4>
          
          <div className="flex gap-6 mt-4">
            <div className="flex items-center gap-2 text-emerald-600 font-bold">
              <CheckCircle2 size={16} />
              <span>Thành công: {progress.success}</span>
            </div>
            <div className="flex items-center gap-2 text-blue-600 font-bold">
              <XCircle size={16} />
              <span>Thất bại: {progress.failed}</span>
            </div>
          </div>
        </div>
      ) : (
        <div className="space-y-6">
          <div className="bg-blue-50/50 border border-blue-100 rounded-xl p-4 flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center shrink-0">
              <span className="text-blue-600 font-bold text-lg">{members.length}</span>
            </div>
            <div>
               <div className="text-[13px] font-bold text-blue-900">Chuẩn bị kết nạp hàng loạt</div>
               <div className="text-[11px] text-blue-600 uppercase font-bold tracking-wider">Đã chọn {members.length} nhân sự</div>
            </div>
          </div>

          <Divider className="my-0">Thông tin chung</Divider>

          <Form form={form} layout="vertical" requiredMark={false} className="cd-drawer-form">
            <div className="grid grid-cols-2 gap-4">
              <Form.Item
                name="decidedNumber"
                label={<span className="text-[12px] font-semibold text-gray-600">{t.enrollment.labels.decisionNumber}</span>}
                rules={[{ required: true, message: t.enrollment.messages.missingDecision }]}
              >
                <Input placeholder="VD: 123/QĐ-CĐ" className="rounded-md" />
              </Form.Item>
              <Form.Item
                name="dateJoinUnion"
                label={<span className="text-[12px] font-semibold text-gray-600">{t.enrollment.labels.dateJoinUnion}</span>}
                rules={[{ required: true }]}
              >
                <Input type="date" className="rounded-md" />
              </Form.Item>
            </div>

            <Form.Item
              name="positionUnion"
              label={<span className="text-[12px] font-semibold text-gray-600">{t.enrollment.labels.unionPosition}</span>}
            >
               <Select
                options={[
                  { value: 'Đoàn Viên', label: 'Đoàn Viên' },
                  { value: 'KT.CĐCS', label: 'KT.CĐCS' },
                  { value: 'PCT CĐCS', label: 'PCT CĐCS' },
                  { value: 'Thủ quỹ CĐCS', label: 'Thủ quỹ CĐCS' },
                  { value: 'Tổ Trưởng', label: 'Tổ Trưởng' },
                  { value: 'UV BCH', label: 'UV BCH' },
                  { value: 'UV UBKT', label: 'UV UBKT' },
                ]}
                className="rounded-md"
              />
            </Form.Item>

            <Form.Item
              name="remark"
              label={<span className="text-[12px] font-semibold text-gray-600">{t.enrollment.labels.note}</span>}
              className="mb-0"
            >
              <Input.TextArea placeholder="..." autoSize={{ minRows: 3 }} className="rounded-md" />
            </Form.Item>
          </Form>
        </div>
      )}
    </CDDrawer>
  )
}
