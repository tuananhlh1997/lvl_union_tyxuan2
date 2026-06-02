import { useState, useEffect } from 'react'
import { useMutation, useQuery } from '@tanstack/react-query'
import { Form, Input, Select, App } from 'antd'
import { getPersonDetailApi, createUnionGoldHeartFundApi, updateUnionGoldHeartFundApi, type UnionGoldHeartFund } from './api'
import { useLanguage } from '@/shared/i18n/useLanguage'
import CDDrawer from '../shared/CDDrawer'

interface AddUnionGoldHeartFundDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onSuccess: () => void
  editingData?: UnionGoldHeartFund | null
}

export default function AddUnionGoldHeartFundDialog({
  open,
  onOpenChange,
  onSuccess,
  editingData,
}: AddUnionGoldHeartFundDialogProps) {
  const { t } = useLanguage()
  const { message } = App.useApp()
  const [form] = Form.useForm()
  const [personId, setPersonId] = useState('')

  const { data: personDetail } = useQuery({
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
        department: editingData.departmentCurrent,
        moneyGold: editingData.moneyGold,
        remark: editingData.remark,
        monthYear: editingData.monthYear || new Date().getFullYear().toString()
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
        moneyGold: Number(values.moneyGold),
        remark: values.remark,
      }
      if (editingData) {
        return updateUnionGoldHeartFundApi(payload)
      }
      return createUnionGoldHeartFundApi(payload)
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
          monthYear: new Date().getFullYear().toString()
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

        <Form.Item
          name="moneyGold"
          label={t.union.care.columns.moneyAmount.replace('\n金额', '')}
          rules={[{ required: true, message: t.union.care.pleaseEnterAmount }]}
        >
          <Input type="number" placeholder={t.union.care.enterAmount} />
        </Form.Item>

        <Form.Item name="remark" label={t.union.care.columns.remark.replace('\n备注', '')}>
          <Input.TextArea placeholder={t.union.care.enterNote} autoSize={{ minRows: 2, maxRows: 4 }} />
        </Form.Item>
      </Form>
    </CDDrawer>
  )
}
