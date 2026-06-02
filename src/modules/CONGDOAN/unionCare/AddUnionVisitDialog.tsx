import { useState, useEffect } from 'react'
import { useMutation, useQuery } from '@tanstack/react-query'
import { Button, Form, Input, App, Tag } from 'antd'
import { createUnionVisitApi, getEmployeesApi, getPersonDetailApi, getUnionMemberDetailApi, updateUnionVisitApi, type CreateUnionVisitPayload, type Employee, type PersonDetail, type UnionVisitData } from './api'
import { useLanguage } from '@/shared/i18n/useLanguage'
import CDDrawer from '../shared/CDDrawer'

interface AddUnionVisitDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onSuccess: (data?: any) => void
  editingData?: UnionVisitData | null
}

export default function AddUnionVisitDialog({ open, onOpenChange, onSuccess, editingData }: AddUnionVisitDialogProps) {
  const { t } = useLanguage()
  const { message } = App.useApp()
  const [form] = Form.useForm()
  const [personId, setPersonId] = useState('')
  const [ttcdId, setTtcdId] = useState('')

  useEffect(() => {
    if (editingData && open) {
      form.setFieldsValue({
        ...editingData,
        dateVisit: editingData.dateVisit?.split('T')[0]
      })
      setPersonId(editingData.personId || '')
      setTtcdId(editingData.leaderEmployeeId || '')
    } else if (!open) {
      form.resetFields()
      setPersonId('')
      setTtcdId('')
    }
  }, [editingData, open, form])

  const { data: personDetail } = useQuery({
    queryKey: ['personDetail', personId],
    queryFn: async () => {
      if (!personId) return null
      const response = await getUnionMemberDetailApi(personId)
      return response.data.data
    },
    enabled: !!personId,
  })

  const { data: ttcdDetail } = useQuery({
    queryKey: ['ttcdDetail', ttcdId],
    queryFn: async () => {
      if (!ttcdId) return null
      const response = await getUnionMemberDetailApi(ttcdId)
      return response.data.data
    },
    enabled: !!ttcdId,
  })

  useEffect(() => {
    if (personDetail) {
      form.setFieldsValue({
        personName: personDetail.personName,
        departmentCurrent: personDetail.departmentCurrent
      })
    }
  }, [personDetail, form])

  useEffect(() => {
    if (ttcdDetail) {
      const positionUpper = ttcdDetail.positionUnion?.toUpperCase() || ''
      if (positionUpper !== 'TỔ TRƯỞNG') {
        message.warning(t.union.care.leaderOnly)
        form.setFieldsValue({ leaderEmployeeId: '', leaderFullName: '', leaderDepartment: '' })
        setTtcdId('')
        return
      }
      form.setFieldsValue({
        leaderFullName: ttcdDetail.personName,
        leaderDepartment: ttcdDetail.departmentCurrent
      })
    }
  }, [ttcdDetail, form, t, message])

  const mutation = useMutation({
    mutationFn: async (values: any) => {
      const payload: CreateUnionVisitPayload = {
        personSerialKey: values.personId,
        dateVisit: new Date(values.dateVisit).toISOString(),
        ttcD_ID: values.leaderEmployeeId,
        moneyMarried: Number(values.moneyMarried || 0),
        moneyPregnancy1: Number(values.moneyPregnancy1 || 0),
        moneyPregnancy2: Number(values.moneyPregnancy2 || 0),
        moneySocialInsurance: Number(values.moneySocialInsurance || 0),
        moneyMiscarriage: Number(values.moneyMiscarriage || 0),
        moneyHospitalStay: Number(values.moneyHospitalStay || 0),
        moneySurgery: Number(values.moneySurgery || 0),
        moneyKhhgd: Number(values.moneyKhhgd || 0),
        moneyFuneral: Number(values.moneyFuneral || 0),
        moneyDifficult: Number(values.moneyDifficult || 0),
      }
      if (editingData) {
        return updateUnionVisitApi(values.personId, payload)
      }
      return createUnionVisitApi(payload)
    },
    onSuccess: () => {
      message.success(editingData ? t.union.dialog.editSuccess : t.union.dialog.addSuccess)
      onOpenChange(false)
      onSuccess()
    },
    onError: () => {
      message.error(editingData ? t.union.dialog.editFailed : t.union.dialog.addFailed)
    }
  })

  const handleSubmit = () => {
    form.validateFields().then(values => mutation.mutate(values))
  }

  const subtitle = (personId || (editingData && editingData.personId)) ? (
    <div className="flex items-center gap-3 text-[13px]">
      <span className="font-semibold text-gray-800">{personDetail?.personName || editingData?.personName}</span>
      <Tag className="m-0 font-mono text-[11px]">{personId || editingData?.personId}</Tag>
      {(personDetail?.departmentCurrent || editingData?.departmentCurrent) && (
        <span className="text-gray-500">— {personDetail?.departmentCurrent || editingData?.departmentCurrent}</span>
      )}
    </div>
  ) : undefined

  return (
    <CDDrawer
      open={open}
      onClose={() => onOpenChange(false)}
      title={editingData ? t.union.dialog.editTitle : t.union.dialog.addTitle}
      subtitle={subtitle}
      width={700}
      cancelText={t.union.common.cancel}
      submitText={editingData ? t.union.common.save : t.union.common.add}
      loading={mutation.isPending}
      onSubmit={handleSubmit}
    >
      <Form form={form} layout="vertical" requiredMark={false} className="cd-drawer-content">
        <div className="space-y-6">
          {/* Thông tin cơ bản */}
          <div>
            <p className="text-[11px] text-gray-400 font-semibold uppercase tracking-wider mb-3">{t.union.care.basicInfo}</p>
            <div className="grid grid-cols-6 gap-x-4">
              <Form.Item
                name="personId"
                label={t.union.care.columns.personId.replace('\n工号', '')}
                className="col-span-2"
                rules={[{ required: true }]}
              >
                <Input
                  placeholder={t.union.care.enterCardNo}
                  disabled={!!editingData}
                  onPressEnter={(e) => setPersonId((e.target as HTMLInputElement).value)}
                  onBlur={(e) => setPersonId(e.target.value)}
                />
              </Form.Item>
              <Form.Item name="personName" label={t.union.care.columns.personName.replace('\n姓名', '')} className="col-span-2">
                <Input disabled />
              </Form.Item>
              <Form.Item name="departmentCurrent" label={t.union.care.columns.department.replace('\n单位', '')} className="col-span-2">
                <Input disabled />
              </Form.Item>

              <Form.Item
                name="leaderEmployeeId"
                label={t.union.care.columns.leaderId.replace('\n组长号', '')}
                className="col-span-2"
                rules={[{ required: true }]}
              >
                <Input
                  placeholder={t.union.care.enterCardNo}
                  onPressEnter={(e) => setTtcdId((e.target as HTMLInputElement).value)}
                  onBlur={(e) => setTtcdId(e.target.value)}
                />
              </Form.Item>
              <Form.Item name="leaderFullName" label={t.union.care.columns.leaderName.replace('\n组长', '')} className="col-span-2">
                <Input disabled />
              </Form.Item>
              <Form.Item name="leaderDepartment" label={t.union.care.columns.leaderDept.replace('\n组长单位', '')} className="col-span-2">
                <Input disabled />
              </Form.Item>

              <Form.Item name="dateVisit" label={t.union.care.columns.dateVisit.replace('\n访问日', '')} className="col-span-6" rules={[{ required: true }]}>
                <Input type="date" />
              </Form.Item>
            </div>
          </div>

          {/* Hỗ trợ tài chính */}
          <div>
            <p className="text-[11px] text-gray-400 font-semibold uppercase tracking-wider mb-3">{t.union.care.financialSupport}</p>
            <div className="grid grid-cols-4 gap-x-4">
              <Form.Item name="moneyMarried" label={t.union.care.columns.moneyMarried.replace('\n结婚金', '')}>
                <Input type="number" />
              </Form.Item>
              <Form.Item name="moneyPregnancy1" label={t.union.care.columns.moneyPregnancy1.replace('\n怀孕1', '')}>
                <Input type="number" />
              </Form.Item>
              <Form.Item name="moneyPregnancy2" label={t.union.care.columns.moneyPregnancy2.replace('\n怀孕2', '')}>
                <Input type="number" />
              </Form.Item>
              <Form.Item name="moneySocialInsurance" label={t.union.care.columns.moneySocialIns.replace('\n社保', '')}>
                <Input type="number" />
              </Form.Item>
              <Form.Item name="moneyMiscarriage" label={t.union.care.columns.moneyMiscarriage.replace('\n流产', '')}>
                <Input type="number" />
              </Form.Item>
              <Form.Item name="moneyHospitalStay" label={t.union.care.columns.moneyHospital.replace('\n住院', '')}>
                <Input type="number" />
              </Form.Item>
              <Form.Item name="moneySurgery" label={t.union.care.columns.moneySurgery.replace('\n手术', '')}>
                <Input type="number" />
              </Form.Item>
              <Form.Item name="moneyKhhgd" label={t.union.care.columns.moneyKHHGD.replace('\n计划生育', '')}>
                <Input type="number" />
              </Form.Item>
              <Form.Item name="moneyFuneral" label={t.union.care.columns.moneyFuneral.replace('\n葬礼', '')}>
                <Input type="number" />
              </Form.Item>
              <Form.Item name="moneyDifficult" label={t.union.care.columns.moneyDifficult.replace('\n困难', '')}>
                <Input type="number" />
              </Form.Item>
            </div>
          </div>
        </div>
      </Form>
    </CDDrawer>
  )
}
