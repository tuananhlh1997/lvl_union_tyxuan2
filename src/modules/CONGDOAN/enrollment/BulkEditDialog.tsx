import { useState, useEffect } from 'react'
import { Form, Input, Button, App, Progress, Divider, Select, Checkbox } from 'antd'
import { updateUnionMemberApi, type EnrollmentMember, type UpdateUnionMemberPayload } from './api'
import { Loader2, CheckCircle2, XCircle } from 'lucide-react'
import { useLanguage } from '@/shared/i18n/useLanguage'
import CDDrawer from '../shared/CDDrawer'

const THEME_COLOR = '#1677ff'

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
  const { message } = App.useApp()
  const [form] = Form.useForm()

  const [isProcessing, setIsProcessing] = useState(false)
  const [progress, setProgress] = useState({ current: 0, total: 0, success: 0, failed: 0 })
  const [fieldsToUpdate, setFieldsToUpdate] = useState<Record<string, boolean>>({
    positionUnion: false,
    appointmentDate: false,
    politicalLevel: false,
    remark: false
  })

  useEffect(() => {
    if (open) {
      form.resetFields()
      setFieldsToUpdate({
        positionUnion: false,
        appointmentDate: false,
        politicalLevel: false,
        remark: false
      })
      setProgress({ current: 0, total: members.length, success: 0, failed: 0 })
    }
  }, [open, members, form])

  const handleClose = () => {
    if (isProcessing) return
    onOpenChange(false)
  }

  const handleSubmit = async () => {
    const hasFieldsToUpdate = Object.values(fieldsToUpdate).some(v => v)
    if (!hasFieldsToUpdate) {
      message.warning(t.enrollment.bulk.selectField)
      return
    }

    try {
      const values = await form.validateFields()
      setIsProcessing(true)
      setProgress({ current: 0, total: members.length, success: 0, failed: 0 })

      let successCount = 0
      let failedCount = 0

      for (let i = 0; i < members.length; i++) {
        const member = members[i]
        const dateStr = member.dateJoinUnion
          ? member.dateJoinUnion.split('T')[0]
          : new Date().toISOString().split('T')[0]
        const payload: UpdateUnionMemberPayload = {
          personSerialKey: member.personSerialKey || member.personId,
          dateJoinUnion: `${dateStr}T00:00:00Z`,
          decidedNumber: member.decidedNumber || '',
        }

        if (fieldsToUpdate.positionUnion && values.positionUnion) payload.positionUnion = values.positionUnion
        if (fieldsToUpdate.appointmentDate && values.appointmentDate) payload.appointmentDate = new Date(values.appointmentDate).toISOString().split('.')[0] + 'Z'
        if (fieldsToUpdate.politicalLevel) payload.politicalLevel = values.politicalLevel
        if (fieldsToUpdate.remark) payload.remark = values.remark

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
        message.success(
          t.enrollment.bulk.updateSuccess
            .replace('{success}', String(successCount))
            .replace('{total}', String(members.length))
        )
        onSuccess()
        setTimeout(() => handleClose(), 1500)
      } else {
        message.error(t.enrollment.bulk.updateFailed)
      }
    } catch (_) { }
  }

  return (
    <CDDrawer
      open={open}
      onClose={handleClose}
      title={t.enrollment.bulk.editTitle}
      width={500}
      cancelText={t.enrollment.buttons.cancel}
      submitText={t.enrollment.bulk.updateAll}
      loading={isProcessing}
      submitDisabled={!Object.values(fieldsToUpdate).some(v => v)}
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
              <div className="text-[13px] font-bold text-blue-900">{t.enrollment.bulk.editDescription}</div>
              <div className="text-[11px] text-blue-600 uppercase font-bold tracking-wider">Chọn các trường cần cập nhật</div>
            </div>
          </div>

          <Divider className="my-0" />

          <Form form={form} layout="vertical" requiredMark={false} className="cd-drawer-form">
            <div className="space-y-4">
              {/* Chức vụ */}
              <div className="flex gap-3">
                <Checkbox
                  checked={fieldsToUpdate.positionUnion}
                  onChange={e => setFieldsToUpdate({ ...fieldsToUpdate, positionUnion: e.target.checked })}
                  className="mt-8"
                />
                <Form.Item
                  label={<span className="text-[12px] font-semibold text-gray-600">{t.enrollment.labels.unionPosition}</span>}
                  name="positionUnion"
                  className="flex-1"
                >
                  <Select
                    disabled={!fieldsToUpdate.positionUnion}
                    options={[
                      { value: 'Đoàn Viên', label: 'Đoàn Viên' },
                      { value: 'KT.CĐCS', label: 'KT.CĐCS' },
                      { value: 'PCT CĐCS', label: 'PCT CĐCS' },
                      { value: 'Thủ quỹ CĐCS', label: 'Thủ quỹ CĐCS' },
                      { value: 'Tổ Trưởng', label: 'Tổ Trưởng' },
                      { value: 'UV BCH', label: 'UV BCH' },
                      { value: 'UV UBKT', label: 'UV UBKT' },
                    ]}
                    placeholder="Chọn chức vụ..."
                  />
                </Form.Item>
              </div>

              {/* Ngày bổ nhiệm */}
              <div className="flex gap-3">
                <Checkbox
                  checked={fieldsToUpdate.appointmentDate}
                  onChange={e => setFieldsToUpdate({ ...fieldsToUpdate, appointmentDate: e.target.checked })}
                  className="mt-8"
                />
                <Form.Item
                  label={<span className="text-[12px] font-semibold text-gray-600">{t.enrollment.labels.appointmentDate}</span>}
                  name="appointmentDate"
                  className="flex-1"
                >
                  <Input type="date" disabled={!fieldsToUpdate.appointmentDate} />
                </Form.Item>
              </div>

              {/* Trình độ chính trị */}
              <div className="flex gap-3">
                <Checkbox
                  checked={fieldsToUpdate.politicalLevel}
                  onChange={e => setFieldsToUpdate({ ...fieldsToUpdate, politicalLevel: e.target.checked })}
                  className="mt-8"
                />
                <Form.Item
                  label={<span className="text-[12px] font-semibold text-gray-600">{t.enrollment.labels.politicalLevel}</span>}
                  name="politicalLevel"
                  className="flex-1"
                >
                  <Input placeholder="Nhập trình độ..." disabled={!fieldsToUpdate.politicalLevel} />
                </Form.Item>
              </div>

              {/* Ghi chú */}
              <div className="flex gap-3">
                <Checkbox
                  checked={fieldsToUpdate.remark}
                  onChange={e => setFieldsToUpdate({ ...fieldsToUpdate, remark: e.target.checked })}
                  className="mt-8"
                />
                <Form.Item
                  label={<span className="text-[12px] font-semibold text-gray-600">{t.enrollment.labels.note}</span>}
                  name="remark"
                  className="flex-1"
                >
                  <Input.TextArea placeholder="..." autoSize={{ minRows: 2 }} disabled={!fieldsToUpdate.remark} />
                </Form.Item>
              </div>
            </div>
          </Form>
        </div>
      )}
    </CDDrawer>
  )
}
