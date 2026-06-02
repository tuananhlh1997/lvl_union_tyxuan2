import { useState, useEffect } from 'react'
import { Form, Input, App, Select } from 'antd'
import { updateUnionMemberApi, type EnrollmentMember, type UpdateUnionMemberPayload } from './api'
import { useLanguage } from '@/shared/i18n/useLanguage'
import CDDrawer from '../shared/CDDrawer'

const formatDateForInput = (dateString: string | null | undefined): string => {
  if (!dateString) return ''
  try {

    const numbers = String(dateString).match(/\d+/g)
    if (!numbers || numbers.length < 3) {
      const d = new Date(dateString!)
      if (isNaN(d.getTime())) return ''
      return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
    }

    let year, month, day
    if (numbers[0].length === 4) {
      year = parseInt(numbers[0], 10)
      month = parseInt(numbers[1], 10)
      day = parseInt(numbers[2], 10)
    } else if (numbers[2].length === 4) {
      year = parseInt(numbers[2], 10)
      const n1 = parseInt(numbers[0], 10)
      const n2 = parseInt(numbers[1], 10)

      if (n1 > 12) {
        day = n1
        month = n2
      } else if (n2 > 12) {
        day = n2
        month = n1
      } else {
        day = n1
        month = n2
      }
    } else {
      const d = new Date(dateString!)
      if (isNaN(d.getTime())) return ''
      return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
    }

    return `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`
  } catch {
    return ''
  }
}

interface EditUnionMemberDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  memberData: EnrollmentMember | null
  onSuccess: (updatedMember?: any) => void
}

export default function EditUnionMemberDialog({
  open,
  onOpenChange,
  memberData,
  onSuccess
}: EditUnionMemberDialogProps) {
  const { t } = useLanguage()
  const { message } = App.useApp()
  const [form] = Form.useForm()
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [initialValues, setInitialValues] = useState<any>(null)

  useEffect(() => {
    if (open && memberData) {
      const formattedDate = formatDateForInput(memberData.dateJoinUnion)
      const data = {
        decidedNumber: memberData.decidedNumber || '',
        dateJoinUnion: formattedDate,
        positionUnion: memberData.positionUnion || 'Đoàn Viên',
        remark: memberData.remark || memberData.notJoinedReason || ''
      }
      setInitialValues(data)
      form.setFieldsValue(data)
    }
  }, [open, memberData, form])

  const formValues = Form.useWatch([], form)

  const isFormChanged = !!formValues && !!initialValues && (
    formValues.decidedNumber !== initialValues.decidedNumber ||
    formValues.dateJoinUnion !== initialValues.dateJoinUnion ||
    formValues.positionUnion !== initialValues.positionUnion ||
    formValues.remark !== initialValues.remark
  )

  const handleClose = () => {
    form.resetFields()
    setInitialValues(null)
    onOpenChange(false)
  }

  const handleSubmit = async () => {
    try {
      const values = await form.validateFields()
      if (!memberData) return

      setIsSubmitting(true)
      const payload: UpdateUnionMemberPayload = {
        personSerialKey: memberData.personSerialKey || memberData.personId
      }

      const dateStr = values.dateJoinUnion
        || (memberData.dateJoinUnion ? memberData.dateJoinUnion.split('T')[0] : new Date().toISOString().split('T')[0])
      payload.dateJoinUnion = `${dateStr}T00:00:00Z`
      payload.positionUnion = values.positionUnion
      payload.remark = values.remark || ''
      payload.decidedNumber = values.decidedNumber

      await updateUnionMemberApi(payload)
      const updatedMember = {
        ...memberData,
        decidedNumber: values.decidedNumber,
        dateJoinUnion: values.dateJoinUnion,
        positionUnion: values.positionUnion,
        remark: values.remark,
        notJoinedReason: values.remark
      }

      message.success(t.enrollment.messages.updateSuccess)
      onSuccess(updatedMember)
      handleClose()
    } catch (error: any) {
      if (error?.response) {
        message.error(error.response?.data?.messageVi || t.enrollment.messages.updateFailed)
      }
    } finally {
      setIsSubmitting(false)
    }
  }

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
      title={<span className="text-[16px] font-bold text-gray-800">{t.enrollment.dialog.editTitle}</span>}
      subtitle={subtitle}
      width={400}
      cancelText={t.enrollment.buttons.cancel}
      submitText={isSubmitting ? t.enrollment.buttons.saving : t.enrollment.buttons.saveChanges}
      loading={isSubmitting}
      submitDisabled={!isFormChanged || isSubmitting}
      onSubmit={handleSubmit}
    >
      <Form form={form} layout="vertical" preserve={false} requiredMark={false} className="cd-drawer-content">
        <div className="flex items-center gap-2 mb-4 border-b border-gray-200 pb-2">
          <span className="text-[12px] font-semibold text-gray-500">
            Cập nhật thông tin
          </span>
        </div>

        <Form.Item name="decidedNumber" label={<span className="text-[12px] font-semibold text-gray-600">{t.enrollment.labels.decisionNumber}</span>}>
          <Input placeholder={t.enrollment.placeholders.enterDecision} className="h-9" />
        </Form.Item>

        <Form.Item name="dateJoinUnion" label={<span className="text-[12px] font-semibold text-gray-600">{t.enrollment.labels.dateJoinUnion}</span>}>
          <Input type="date" className="h-9" />
        </Form.Item>

        <Form.Item name="positionUnion" label={<span className="text-[12px] font-semibold text-gray-600">{t.enrollment.labels.unionPosition}</span>}>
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

        <Form.Item name="remark" label={<span className="text-[12px] font-semibold text-gray-600">{t.enrollment.labels.note}</span>}>
          <Input.TextArea placeholder={t.enrollment.placeholders.enterNote} autoSize={{ minRows: 3, maxRows: 5 }} className="rounded-md" />
        </Form.Item>
      </Form>
    </CDDrawer>
  )
}
