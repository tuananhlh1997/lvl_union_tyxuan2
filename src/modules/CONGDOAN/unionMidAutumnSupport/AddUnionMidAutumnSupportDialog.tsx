import { useState, useEffect, useMemo } from 'react'
import { useMutation, useQuery } from '@tanstack/react-query'
import { Drawer, Button, Form, Input, Select, App } from 'antd'
import { createUnionMidAutumnSupportApi, getChildInfoApi, type UnionMidAutumnSupport } from './api'
import { useLanguage } from '@/shared/i18n/useLanguage'
import CDDrawer from '../shared/CDDrawer'

const THEME_COLOR = '#1677ff'

interface AddUnionMidAutumnSupportDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onSuccess: () => void
  editingData?: UnionMidAutumnSupport | null
  year?: string
}

export default function AddUnionMidAutumnSupportDialog({
  open,
  onOpenChange,
  onSuccess,
  editingData,
  year,
}: AddUnionMidAutumnSupportDialogProps) {
  const { t } = useLanguage()
  const { message } = App.useApp()
  const [form] = Form.useForm()
  const [cardNo, setCardNo] = useState('')
  const [personId, setPersonId] = useState('')
  const [loadChildren, setLoadChildren] = useState(false)

  const { data: childrenList = [], isLoading: childrenLoading } = useQuery({
    queryKey: ['midAutumnChildInfo', personId],
    queryFn: async () => {
      if (!personId) return []
      const response = await getChildInfoApi(personId)
      return response.data.data || []
    },
    enabled: !!personId && loadChildren && !editingData,
  })

  useEffect(() => {
    if (!childrenLoading && loadChildren && !editingData && personId) {
      if (childrenList.length === 0) {
        message.warning(t.union.midAutumn.messages.noChildren)
        setLoadChildren(false)
      } else {
        form.setFieldsValue({
          childName: childrenList[0].relationshipName,
          relationshipStt: childrenList[0].relationshipStt
        })
      }
    }
  }, [childrenLoading, childrenList, loadChildren, editingData, personId, t, form, message])

  const childOptions = useMemo(() =>
    childrenList.map(child => ({
      value: child.relationshipName,
      label: child.relationshipName
    })), [childrenList]
  )

  useEffect(() => {
    if (editingData && open) {
      setPersonId(editingData.personId)
      setCardNo(editingData.personId || '')
      form.setFieldsValue({
        childName: editingData.childName,
        relationshipStt: editingData.relationshipStt,
        money: editingData.money
      })
    } else if (!open) {
      handleClose()
    }
  }, [editingData, open, form])

  const mutation = useMutation({
    mutationFn: async (values: any) => {
      const payload = {
        personSerialKey: personId,
        relationshipStt: values.relationshipStt,
        year: Number(year) || new Date().getFullYear(),
        money: Number(values.money),
      }
      return createUnionMidAutumnSupportApi(payload)
    },
    onSuccess: () => {
      message.success(editingData ? t.union.common.updateSuccess : t.union.common.addSuccess)
      handleClose()
      onSuccess()
    },
    onError: (error: any) => {
      const msg = error?.response?.data?.messageVi || error?.response?.data?.message || t.union.common.actionFailed
      message.error(msg)
    },
  })

  const handleClose = () => {
    form.resetFields()
    setPersonId('')
    setCardNo('')
    setLoadChildren(false)
    onOpenChange(false)
  }

  const handleSearchChildren = () => {
    if (!cardNo) {
      message.error(t.union.midAutumn.placeholders.enterPersonId)
      return
    }
    setPersonId(cardNo)
    setLoadChildren(true)
  }

  const handleSubmit = async () => {
    try {
      const values = await form.validateFields()
      mutation.mutate(values)
    } catch (_) { }
  }

  return (
    <CDDrawer
      open={open}
      onClose={handleClose}
      title={editingData ? `${t.union.midAutumn.dialog.editTitle} ${editingData.personName}` : t.union.midAutumn.dialog.addTitle}
      width={500}
      cancelText={t.union.common.cancel}
      submitText={editingData ? t.union.common.update : t.union.common.add}
      loading={mutation.isPending}
      onSubmit={handleSubmit}
    >
      {!editingData && (
        <div className="mb-6">
          <span className="text-[11px] font-semibold text-gray-500 uppercase block mb-1.5">
            {t.union.common.search}
          </span>
          <div className="flex gap-2">
            <Input
              placeholder={t.union.midAutumn.placeholders.enterPersonId}
              value={cardNo}
              onChange={(e) => setCardNo(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSearchChildren()}
              className="h-9"
            />
            <Button
              type="primary"
              onClick={handleSearchChildren}
              loading={childrenLoading}
              className="h-9 px-4"
              style={{ background: THEME_COLOR, borderColor: THEME_COLOR }}
            >
              {t.union.common.searchButton}
            </Button>
          </div>
        </div>
      )}

      <Form form={form} layout="vertical" preserve={false} requiredMark={false} className="cd-drawer-form">
        <div className="p-3 bg-gray-50 rounded border border-gray-200 mb-4">
          <span className="text-[11px] font-semibold text-gray-500 uppercase block mb-2">
            {t.union.midAutumn.dialog.supportInfo}
          </span>

          {editingData && (
            <div className="grid grid-cols-2 gap-4 mb-4">
              <div>
                <label className="text-[11px] font-bold text-gray-500 block mb-1 uppercase">{t.union.member.labels.fullName}</label>
                <div className="px-3 py-1.5 bg-white border border-gray-200 rounded text-[13px] text-gray-700">
                  {editingData.personName}
                </div>
              </div>
              <div>
                <div className="px-3 py-1.5 bg-white border border-gray-200 rounded text-[13px] text-gray-700">
                  {editingData.departmentCurrent}
                </div>
              </div>
            </div>
          )}

          <Form.Item
            name="childName"
            label={<span className="text-[12px] font-semibold text-gray-600">{t.union.midAutumn.labels.childName} <span className="text-red-500">*</span></span>}
            rules={[{ required: true, message: t.union.midAutumn.messages.selectChild }]}
          >
            {editingData ? (
              <Input disabled className="h-9 bg-white" />
            ) : (
              <Select
                options={childOptions}
                placeholder={childrenLoading ? t.union.common.loading : t.union.common.select}
                onChange={(value) => {
                  const selected = childrenList.find(c => c.relationshipName === value)
                  if (selected) {
                    form.setFieldsValue({ relationshipStt: selected.relationshipStt })
                  }
                }}
                className="h-9"
              />
            )}
          </Form.Item>

          <Form.Item name="relationshipStt" hidden><Input /></Form.Item>

          <Form.Item
            name="money"
            label={<span className="text-[12px] font-semibold text-gray-600">{t.union.midAutumn.labels.supportMoney} <span className="text-red-500">*</span></span>}
            rules={[{ required: true, message: t.union.midAutumn.messages.enterMoney }]}
          >
            <Input type="number" placeholder={t.union.midAutumn.placeholders.supportMoney} className="h-9" />
          </Form.Item>
        </div>
      </Form>
    </CDDrawer>
  )
}
