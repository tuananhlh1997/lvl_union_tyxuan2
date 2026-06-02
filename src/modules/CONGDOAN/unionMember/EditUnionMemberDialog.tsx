// UTF-8
import { useState, useEffect } from 'react'
import { Form, Input, DatePicker, Row, Col, App, Tag } from 'antd'
import { useLanguage } from '@/shared/i18n/useLanguage'
import { updateUnionMemberApi } from './api'
import type { UnionMember } from './api'
import CDDrawer from '../shared/CDDrawer'
import dayjs from 'dayjs'
import { User, ClipboardList } from 'lucide-react'

interface EditUnionMemberDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onSuccess?: (updatedData?: any) => void
  memberData: UnionMember | null
}

const THEME_COLOR = '#1677ff'

export default function EditUnionMemberDialog({ open, onOpenChange, onSuccess, memberData }: EditUnionMemberDialogProps) {
  const { t } = useLanguage()
  const { message } = App.useApp()
  const [form] = Form.useForm()
  const [isLoading, setIsLoading] = useState(false)

  useEffect(() => {
    if (open && memberData) {
      form.setFieldsValue({
        ...memberData,
        dateJoinUnion: memberData.dateJoinUnion ? dayjs(memberData.dateJoinUnion) : null,
        appointmentDate: memberData.appointmentDate ? dayjs(memberData.appointmentDate) : null,
        dateJoinParty: memberData.dateJoinParty ? dayjs(memberData.dateJoinParty) : null
      })
    }
  }, [open, memberData, form])

  const handleSubmit = async () => {
    try {
      const values = await form.validateFields()
      if (!memberData?.personId) return

      setIsLoading(true)
      const toIsoDate = (d: any, fallback?: string | null) => {
        if (d) return d.format('YYYY-MM-DD') + 'T00:00:00Z'
        if (fallback) return fallback.split('T')[0] + 'T00:00:00Z'
        return new Date().toISOString().split('T')[0] + 'T00:00:00Z'
      }
      const payload = {
        ...values,
        personId: memberData.personId,
        dateJoinUnion: toIsoDate(values.dateJoinUnion, memberData.dateJoinUnion),
        appointmentDate: values.appointmentDate ? values.appointmentDate.format('YYYY-MM-DD') + 'T00:00:00Z' : null,
        dateJoinParty: values.dateJoinParty ? values.dateJoinParty.format('YYYY-MM-DD') + 'T00:00:00Z' : null,
      }

      const response = await updateUnionMemberApi(payload)

      if (response.data.success) {
        message.success(t.union.member.dialog.successUpdate)
        onSuccess?.({ ...memberData, ...payload })
        onOpenChange(false)
      } else {
        message.error(response.data.messageVi || t.union.member.dialog.errorUpdate)
      }
    } catch {
      // validation
    } finally {
      setIsLoading(false)
    }
  }

  const handleClose = () => {
    form.resetFields()
    onOpenChange(false)
  }

  // Header thông tin nhân viên có màu nhưng gọn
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
      title={<span className="text-[16px] font-bold text-gray-800">{t.union.member.dialog.editTitle}</span>}
      subtitle={subtitle}
      width={500}
      cancelText={t.union.common.cancel}
      submitText={t.union.common.save}
      loading={isLoading}
      onSubmit={handleSubmit}
    >
      <Form
        form={form}
        layout="vertical"
        preserve={false}
        requiredMark={false}
        className="cd-drawer-content"
      >
        {/* SECTION: BASIC INFO */}
        <div className="flex items-center gap-2 mb-4 border-b border-gray-200 pb-2">
          <span className="text-[12px] font-semibold text-gray-500">
            {t.union.member.dialog.infoBasic}
          </span>
        </div>

        <Row gutter={[16, 0]}>
          <Col span={12}>
            <Form.Item label={<span className="text-[12px] font-semibold text-gray-600">{t.union.member.labels.decidedNumber}</span>} name="decidedNumber">
              <Input placeholder="Nhập số quyết định..." className="h-9" />
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item label={<span className="text-[12px] font-semibold text-gray-600">{t.union.member.labels.politicalLevel}</span>} name="politicalLevel">
              <Input placeholder="Trình độ chính trị..." className="h-9" />
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item label={<span className="text-[12px] font-semibold text-gray-600">{t.union.member.labels.moveIn}</span>} name="moveTo">
              <Input placeholder="Nơi chuyển đến..." className="h-9" />
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item label={<span className="text-[12px] font-semibold text-gray-600">{t.union.member.labels.moveOut}</span>} name="moveAway">
              <Input placeholder="Nơi chuyển đi..." className="h-9" />
            </Form.Item>
          </Col>
        </Row>

        <div className="h-4" />

        {/* SECTION: UNION INFO */}
        <div className="flex items-center gap-2 mb-4 border-b border-gray-200 pb-2">
          <span className="text-[12px] font-semibold text-gray-500">
            {t.union.member.dialog.infoUnion}
          </span>
        </div>

        <Row gutter={[16, 0]}>
          <Col span={12}>
            <Form.Item label={<span className="text-[12px] font-semibold text-gray-600">{t.union.member.labels.appointDate}</span>} name="appointmentDate">
              <DatePicker className="w-full h-9" format="DD/MM/YYYY" placeholder="Ngày bổ nhiệm..." />
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item label={<span className="text-[12px] font-semibold text-gray-600">{t.union.member.labels.joinUnionDate}</span>} name="dateJoinUnion">
              <DatePicker className="w-full h-9" format="DD/MM/YYYY" placeholder="Ngày vào công đoàn..." />
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item label={<span className="text-[12px] font-semibold text-gray-600">{t.union.member.labels.unionPosition}</span>} name="positionUnion">
              <Input placeholder="Chức vụ công đoàn..." className="h-9" />
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item label={<span className="text-[12px] font-semibold text-gray-600">{t.union.member.labels.unionCard}</span>} name="unionCard">
              <Input placeholder="Số thẻ công đoàn..." className="h-9" />
            </Form.Item>
          </Col>
        </Row>
      </Form>
    </CDDrawer>
  )
}
