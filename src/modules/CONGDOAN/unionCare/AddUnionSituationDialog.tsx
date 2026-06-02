import { useState, useEffect } from 'react'
import { useMutation, useQuery } from '@tanstack/react-query'
import { Form, Input, Select, Radio, App } from 'antd'
import { createUnionSituationApi, updateUnionSituationApi, getPersonDetailApi, type UnionSituation } from './api'
import { useLanguage } from '@/shared/i18n/useLanguage'
import CDDrawer from '../shared/CDDrawer'

interface AddUnionSituationDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onSuccess: () => void
  editingData?: UnionSituation | null
}

export default function AddUnionSituationDialog({
  open,
  onOpenChange,
  onSuccess,
  editingData,
}: AddUnionSituationDialogProps) {
  const { t } = useLanguage()
  const { message } = App.useApp()
  const [form] = Form.useForm()
  const [personId, setPersonId] = useState('')

  const { data: personDetail, isLoading: isLoadingPerson } = useQuery({
    queryKey: ['personDetail', personId],
    queryFn: async () => {
      if (!personId) return null
      const response = await getPersonDetailApi(personId)
      return response.data.data
    },
    enabled: !!personId,
  })

  useEffect(() => {
    if (personDetail) {
      form.setFieldsValue({
        personName: personDetail.personName,
        department: personDetail.departmentCurrent
      })
    }
  }, [personDetail, form])

  useEffect(() => {
    if (editingData && open) {
      setPersonId(editingData.personId)
      form.setFieldsValue({
        personSerialKey: editingData.personId,
        personName: editingData.personName,
        department: editingData.departmentId,
        monthYear: editingData.monthYear || new Date().getFullYear().toString(),
        situationType: editingData.poor ? 'poor' : 'nearPoor'
      })
    } else if (!open) {
      form.resetFields()
      setPersonId('')
    }
  }, [editingData, open, form])

  const mutation = useMutation({
    mutationFn: async (values: any) => {
      const payload = {
        personSerialKey: values.personSerialKey,
        monthYear: values.monthYear,
        isPoor: values.situationType === 'poor',
        isNearPoor: values.situationType === 'nearPoor',
      }
      if (editingData) {
        return updateUnionSituationApi(payload as any)
      }
      return createUnionSituationApi(payload as any)
    },
    onSuccess: () => {
      message.success(editingData ? t.union.dialog.editSuccess : t.union.dialog.addSuccess)
      onOpenChange(false)
      onSuccess()
    },
    onError: () => {
      message.error(editingData ? t.union.dialog.editFailed : t.union.dialog.addFailed)
    },
  })

  const handleSubmit = () => {
    form.validateFields().then((values) => {
      mutation.mutate(values)
    })
  }

  const yearOptions = Array.from({ length: 10 }, (_, i) => {
    const year = new Date().getFullYear() - i
    return { label: year.toString(), value: year.toString() }
  })

  return (
    <CDDrawer
      open={open}
      onClose={() => onOpenChange(false)}
      title={editingData ? t.union.dialog.editTitle : t.union.dialog.addTitle}
      cancelText={t.union.common.cancel}
      submitText={editingData ? t.union.common.save : t.union.common.add}
      loading={mutation.isPending}
      onSubmit={handleSubmit}
      width={450}
    >
      <Form
        form={form}
        layout="vertical"
        className="cd-drawer-content"
        requiredMark={false}
        initialValues={{
          monthYear: new Date().getFullYear().toString(),
          situationType: 'poor'
        }}
      >
        <Form.Item
          name="personSerialKey"
          label={t.union.care.columns.personId.replace('\n工号', '')}
          rules={[{ required: true, message: t.union.care.enterCardNo }]}
        >
          <Input
            placeholder={t.union.care.enterCardNo}
            disabled={!!editingData}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                setPersonId((e.target as HTMLInputElement).value)
              }
            }}
          />
        </Form.Item>

        <div className="grid grid-cols-2 gap-4">
          <Form.Item name="personName" label={t.union.care.columns.personName.replace('\n姓名', '')}>
            <Input disabled />
          </Form.Item>
          <Form.Item name="department" label={t.union.care.columns.department.replace('\n单位', '')}>
            <Input disabled />
          </Form.Item>
        </div>

        <Form.Item name="monthYear" label={t.union.common.year.replace(':', '')}>
          <Select options={yearOptions} disabled={!!editingData} />
        </Form.Item>

        <Form.Item name="situationType" label={t.union.care.situationTab}>
          <Radio.Group className="flex flex-col gap-2">
            <Radio value="poor" className="text-[13px]">{t.union.care.situationTypes.poor}</Radio>
            <Radio value="nearPoor" className="text-[13px]">{t.union.care.situationTypes.nearPoor}</Radio>
          </Radio.Group>
        </Form.Item>
      </Form>
    </CDDrawer>
  )
}
