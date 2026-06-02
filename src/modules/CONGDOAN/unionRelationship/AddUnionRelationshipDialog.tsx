import { useEffect, useMemo, useState } from 'react'
import { useMutation, useQuery } from '@tanstack/react-query'
import { Form, Input, Button, Checkbox, Select, App, DatePicker } from 'antd'
import { createUnionRelationshipApi, updateUnionRelationshipApi, getPersonRelationshipTypesApi, type UnionRelationship } from './api'
import { useLanguage } from '@/shared/i18n/useLanguage'
import CDDrawer from '../shared/CDDrawer'
import dayjs from 'dayjs'

interface AddUnionRelationshipDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  personSerialKey: string
  createId: string
  onSuccess: () => void
  editingData?: UnionRelationship | null
}

export default function AddUnionRelationshipDialog({
  open,
  onOpenChange,
  personSerialKey,
  createId,
  onSuccess,
  editingData,
}: AddUnionRelationshipDialogProps) {
  const { t } = useLanguage()
  const { message } = App.useApp()
  const [form] = Form.useForm()
  const [isYearOnly, setIsYearOnly] = useState(false)

  const { data: relationshipTypes = [] } = useQuery({
    queryKey: ['personRelationshipTypes'],
    queryFn: async () => {
      const response = await getPersonRelationshipTypesApi()
      return response.data.data || []
    },
  })

  const relationshipOptions = useMemo(() =>
    relationshipTypes.map(type => ({
      value: type.personRelationshipId,
      label: type.personRelationshipName
    })), [relationshipTypes]
  )

  useEffect(() => {
    if (editingData && open) {
      const selectedType = relationshipTypes.find(t => t.personRelationshipName === editingData.personRelationshipName)
      setIsYearOnly(editingData.isYearOfBirth)

      let birthdayValue: any = null
      if (editingData.birthDay) {
        if (editingData.isYearOfBirth) {
          birthdayValue = dayjs(editingData.birthDay, 'YYYY')
        } else {
          birthdayValue = dayjs(editingData.birthDay, 'DD/MM/YYYY')
        }
      }

      form.setFieldsValue({
        relationshipId: selectedType?.personRelationshipId || '',
        relationshipName: editingData.relationshipName || '',
        relationshipBirthday: birthdayValue,
        isYear: editingData.isYearOfBirth,
        homieId: editingData.homieId || '',
        isWork: editingData.isWork,
        relationshipSTT: editingData.relationshipSTT,
      })
    } else if (!open) {
      form.resetFields()
      setIsYearOnly(false)
    }
  }, [editingData, open, relationshipTypes, form])

  const mutation = useMutation({
    mutationFn: (values: any) => {
      const birthdayValue = values.relationshipBirthday
        ? (isYearOnly ? values.relationshipBirthday.format('YYYY-01-01') : values.relationshipBirthday.format('YYYY-MM-DD'))
        : ''

      const data = {
        personSerialKey,
        relationshipId: values.relationshipId,
        relationshipName: values.relationshipName,
        relationshipBirthday: birthdayValue,
        isYear: isYearOnly,
        homieId: values.homieId || '',
        isWork: values.isWork || false,
        createId,
        relationshipSTT: editingData?.relationshipSTT || 0,
      }

      return editingData ? updateUnionRelationshipApi(data) : createUnionRelationshipApi(data)
    },
    onSuccess: () => {
      message.success(editingData ? t.union.relationship.messages.updateSuccess : t.union.relationship.messages.addSuccess)
      onOpenChange(false)
      onSuccess()
    },
    onError: (error: any) => {
      const msg = error?.response?.data?.messageVi || error?.response?.data?.message || t.union.relationship.messages.actionFailed
      message.error(msg)
    },
  })

  const handleSubmit = async () => {
    try {
      const values = await form.validateFields()
      mutation.mutate(values)
    } catch (_) { }
  }

  return (
    <CDDrawer
      open={open}
      onClose={() => onOpenChange(false)}
      title={editingData ? `${t.union.relationship.dialog.editTitle} ${editingData.relationshipName}` : t.union.relationship.dialog.addTitle}
      cancelText={t.union.common.cancel}
      submitText={editingData ? t.union.common.update : t.union.common.add}
      loading={mutation.isPending}
      onSubmit={handleSubmit}
    >
      <Form
        form={form}
        layout="vertical"
        preserve={false}
        requiredMark={false}
        className="premium-form"
      >
        <div className="space-y-5">
          <div className="p-4 bg-gray-50 rounded-xl border border-gray-100 space-y-4">
            <Form.Item
              name="relationshipId"
              label={<span className="text-[12px] font-semibold text-gray-600">{t.union.relationship.labels.relationCode} <span className="text-red-500">*</span></span>}
              rules={[{ required: true, message: t.union.relationship.messages.pleaseSelectRelationCode }]}
            >
              <Select
                options={relationshipOptions}
                placeholder={t.union.relationship.placeholders.select}
                className="h-10 text-[13px]"
                variant="filled"
              />
            </Form.Item>

            <Form.Item
              name="relationshipName"
              label={<span className="text-[12px] font-semibold text-gray-600">{t.union.relationship.labels.relationName} <span className="text-red-500">*</span></span>}
              rules={[{ required: true, message: t.union.relationship.messages.pleaseEnterRelationName }]}
            >
              <Input
                placeholder={t.union.relationship.placeholders.enterName}
                className="h-10 text-[13px] rounded-lg"
                variant="filled"
              />
            </Form.Item>
          </div>

          <div className="p-4 bg-white rounded-xl border border-gray-100 space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <Form.Item
                name="relationshipBirthday"
                label={<span className="text-[12px] font-semibold text-gray-600">{t.union.relationship.labels.birthday}</span>}
              >
                {isYearOnly ? (
                  <DatePicker picker="year" className="w-full h-10 text-[13px]" variant="filled" />
                ) : (
                  <DatePicker format="DD/MM/YYYY" className="w-full h-10 text-[13px]" variant="filled" />
                )}
              </Form.Item>

              <Form.Item
                name="homieId"
                label={<span className="text-[12px] font-semibold text-gray-600">{t.union.relationship.labels.cardNo}</span>}
              >
                <Input
                  placeholder={t.union.relationship.placeholders.enterCardNo}
                  className="h-10 text-[13px] rounded-lg"
                  variant="filled"
                />
              </Form.Item>
            </div>

            <div className="flex gap-6 pt-2">
              <Form.Item name="isYear" valuePropName="checked" className="mb-0">
                <Checkbox
                  className="text-[12px] font-medium text-gray-600"
                  onChange={(e) => setIsYearOnly(e.target.checked)}
                >
                  {t.union.relationship.labels.onlyYear}
                </Checkbox>
              </Form.Item>

              <Form.Item name="isWork" valuePropName="checked" className="mb-0">
                <Checkbox className="text-[12px] font-medium text-gray-600">
                  {t.union.relationship.labels.isWorking}
                </Checkbox>
              </Form.Item>
            </div>
          </div>

          {editingData && (
            <div className="p-3 bg-blue-50 rounded-lg border border-blue-100">
              <div className="text-[11px] font-bold text-blue-400 uppercase tracking-widest mb-1">{t.enrollment.labels.employeeId}</div>
              <div className="text-[14px] font-bold text-blue-700">{personSerialKey}</div>
            </div>
          )}
        </div>
      </Form>
    </CDDrawer>
  )
}
