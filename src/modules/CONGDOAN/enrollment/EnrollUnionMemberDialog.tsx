import { useEffect } from 'react'
import { useMutation, useQuery } from '@tanstack/react-query'
import { Form, Input, App, Select } from 'antd'
import { createUnionMemberApi, getUnionMemberDetailApi, type EnrollmentMember, type CreateUnionMemberPayload } from './api'
import { useLanguage } from '@/shared/i18n/useLanguage'
import CDDrawer from '../shared/CDDrawer'
import dayjs from 'dayjs'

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
  const { message } = App.useApp()
  const [form] = Form.useForm()

  const { data: unionMemberCheck, isLoading: isChecking, refetch: checkMember } = useQuery({
    queryKey: ['check-union-member', memberData?.personSerialKey],
    queryFn: async () => {
      if (!memberData?.personSerialKey) return null
      try {
        const response = await getUnionMemberDetailApi(memberData.personSerialKey)
        return response.data
      } catch {
        return null
      }
    },
    enabled: false,
  })

  const enrollMutation = useMutation({
    mutationFn: (payload: CreateUnionMemberPayload) => createUnionMemberApi(payload),
    onSuccess: (response) => {
      message.success(response.data.messageVi || t.enrollment.messages.enrollSuccess)
      onSuccess()
      handleClose()
    },
    onError: (error: any) => {
      message.error(error.response?.data?.messageVi || t.enrollment.messages.enrollFailed)
    }
  })

  useEffect(() => {
    if (open && memberData) {
      checkMember()
      form.setFieldsValue({
        dateJoinUnion: dayjs().format('YYYY-MM-DD'),
        positionUnion: 'Đoàn Viên',
      })
    }
  }, [open, memberData, form, checkMember])

  const handleClose = () => {
    form.resetFields()
    onOpenChange(false)
  }

  const handleSubmit = async () => {
    try {
      const values = await form.validateFields()
      if (!memberData) return

      const payload: CreateUnionMemberPayload = {
        personSerialKey: memberData.personSerialKey || memberData.personId,
        decidedNumber: values.decidedNumber,
        dateJoinUnion: new Date(values.dateJoinUnion).toISOString().split('.')[0] + 'Z',
        remark: values.remark || '',
        positionUnion: values.positionUnion || 'Đoàn Viên'
      }

      enrollMutation.mutate(payload)
    } catch (_) { }
  }

  const isAlreadyMember = unionMemberCheck?.success && unionMemberCheck?.data?.dateJoinUnion
  const isPending = enrollMutation.isPending

  const subtitle = memberData ? (
    <div className="flex items-center gap-2 text-[13px] text-gray-600">
      <span className="font-semibold text-gray-800">{memberData.personName}</span>
      <span className="text-gray-300">|</span>
      <span className="font-medium">{memberData.personId}</span>
      {memberData.departmentCurrent && (
        <>
          <span className="text-gray-300">|</span>
          <span>{memberData.departmentCurrent}</span>
        </>
      )}
    </div>
  ) : undefined

  return (
    <CDDrawer
      open={open}
      onClose={handleClose}
      title={<span className="text-[16px] font-bold text-gray-800">{t.enrollment.dialog.enrollTitle}</span>}
      subtitle={subtitle}
      width={400}
      cancelText={t.enrollment.buttons.cancel}
      submitText={isPending ? t.enrollment.buttons.processing : t.enrollment.buttons.enroll}
      loading={isPending}
      onSubmit={handleSubmit}
      hideSubmit={!!isAlreadyMember || isChecking}
    >
      {isChecking ? (
        <div className="flex items-center justify-center py-6">
          <span className="text-sm text-gray-500">{t.enrollment.dialog.checking}</span>
        </div>
      ) : isAlreadyMember ? (
        <div className="py-4 px-4 bg-green-50 rounded-lg border border-green-100 text-center mt-2">
          <p className="text-sm font-semibold text-green-700">{t.enrollment.dialog.alreadyMember}</p>
          <p className="text-xs text-gray-500 mt-2">
            {t.enrollment.dialog.dateJoined}: <span className="font-medium">{new Date(unionMemberCheck.data.dateJoinUnion).toLocaleDateString('vi-VN')}</span>
          </p>
          <p className="text-xs text-gray-500">
            {t.enrollment.dialog.decisionNumber}: <span className="font-medium">{unionMemberCheck.data.decidedNumber}</span>
          </p>
        </div>
      ) : (
        <Form form={form} layout="vertical" preserve={false} requiredMark={false} className="cd-drawer-content">
          <div className="flex items-center gap-2 mb-4 border-b border-gray-200 pb-2">
            <span className="text-[12px] font-semibold text-gray-500">
              Thông tin kết nạp
            </span>
          </div>

          <Form.Item
            name="decidedNumber"
            label={<span className="text-[12px] font-semibold text-gray-600">{t.enrollment.labels.decisionNumber}</span>}
            rules={[{ required: true, message: t.enrollment.messages.missingDecision }]}
          >
            <Input placeholder={t.enrollment.placeholders.enterDecision} className="h-9" />
          </Form.Item>

          <Form.Item
            name="dateJoinUnion"
            label={<span className="text-[12px] font-semibold text-gray-600">{t.enrollment.labels.dateJoinUnion}</span>}
            rules={[{ required: true, message: 'Bắt buộc chọn ngày' }]}
          >
            <Input type="date" className="h-9" />
          </Form.Item>

          <Form.Item
            name="positionUnion"
            label={<span className="text-[12px] font-semibold text-gray-600">{t.enrollment.labels.unionPosition}</span>}
          >
            <Select
              className="h-9"
              options={[
                { value: 'Đoàn Viên', label: 'Đoàn Viên' },
                { value: 'KT.CĐCS', label: 'KT.CĐCS' },
                { value: 'PCT CĐCS', label: 'PCT CĐCS' },
                { value: 'Thủ quỹ CĐCS', label: 'Thủ quỹ CĐCS' },
                { value: 'Tổ Trưởng', label: 'Tổ Trưởng' },
                { value: 'UV BCH', label: 'UV BCH' },
                { value: 'UV UBKT', label: 'UV UBKT' },
                { value: 'UV.BCH', label: 'UV.BCH' },
                { value: 'UV.BCHCĐCS', label: 'UV.BCHCĐCS' },
                { value: 'UV.UBKT', label: 'UV.UBKT' },
              ]}
              placeholder={t.enrollment.placeholders.selectPosition}
            />
          </Form.Item>

          <Form.Item
            name="remark"
            label={<span className="text-[12px] font-semibold text-gray-600">{t.enrollment.labels.note}</span>}
          >
            <Input.TextArea placeholder={t.enrollment.placeholders.enterNote} autoSize={{ minRows: 2, maxRows: 4 }} className="rounded-md" />
          </Form.Item>
        </Form>
      )}
    </CDDrawer>
  )
}
