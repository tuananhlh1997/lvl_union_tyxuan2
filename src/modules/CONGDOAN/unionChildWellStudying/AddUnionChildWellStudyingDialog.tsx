import { useState, useEffect, useMemo } from 'react'
import { useMutation, useQuery } from '@tanstack/react-query'
import { Drawer, Button, Form, Input, Select, App } from 'antd'
import { createUnionChildWellStudyingApi, updateUnionChildWellStudyingApi, getChildInfoApi, type UnionChildWellStudying } from './api'
import { useLanguage } from '@/shared/i18n/useLanguage'
import CDDrawer from '../shared/CDDrawer'

const THEME_COLOR = '#1677ff'

interface AddUnionChildWellStudyingDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onSuccess: () => void
  editingData?: UnionChildWellStudying | null
  year?: string
}

export default function AddUnionChildWellStudyingDialog({
  open,
  onOpenChange,
  onSuccess,
  editingData,
  year,
}: AddUnionChildWellStudyingDialogProps) {
  const { t } = useLanguage()
  const { message } = App.useApp()
  const [form] = Form.useForm()
  const [cardNo, setCardNo] = useState('')
  const [personId, setPersonId] = useState('')
  const [loadChildren, setLoadChildren] = useState(false)

  const lopOptions = useMemo(() =>
    Array.from({ length: 12 }, (_, i) => ({
      value: (i + 1).toString(),
      label: (i + 1).toString()
    })), []
  )

  const { data: childrenList = [], isLoading: childrenLoading } = useQuery({
    queryKey: ['childInfo', personId],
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
        message.warning(t.union.childStudying.dialog.noChildFound)
        setLoadChildren(false)
      } else {
        form.setFieldsValue({
          childName: childrenList[0].relationshipName,
          relationshipStt: childrenList[0].relationshipStt,
          birthYear: childrenList[0].birthYear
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
        birthYear: editingData.birthYear?.toString() || '',
        class: editingData.class || '',
        place: editingData.place || '',
        remark: editingData.remark || ''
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
        year: year || new Date().getFullYear().toString(),
        class: values.class,
        place: values.place,
        remark: values.remark,
        birthYear: Number(values.birthYear),
      }
      if (editingData) {
        return updateUnionChildWellStudyingApi(payload)
      }
      return createUnionChildWellStudyingApi(payload)
    },
    onSuccess: () => {
      message.success(editingData ? t.union.childStudying.dialog.successUpdate : t.union.childStudying.dialog.successAdd)
      handleClose()
      onSuccess()
    },
    onError: (error: any) => {
      const msg = error?.response?.data?.messageVi || error?.response?.data?.message || t.union.childStudying.dialog.failUpdate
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
      message.error(t.union.childStudying.dialog.cardRequired)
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
      title={editingData ? `${t.union.childStudying.dialog.editTitle} ${editingData.personName}` : t.union.childStudying.dialog.addTitle}
      width={500}
      cancelText={t.union.childStudying.buttons.cancel}
      submitText={editingData ? t.union.childStudying.buttons.update : t.union.childStudying.buttons.add}
      loading={mutation.isPending}
      onSubmit={handleSubmit}
    >
      {!editingData && (
        <div className="mb-6">
          <span className="text-[11px] font-semibold text-gray-500 uppercase block mb-1.5">
            {t.union.childStudying.labels.search}
          </span>
          <div className="flex gap-2">
            <Input
              placeholder={t.union.childStudying.dialog.searchPlaceholder}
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
              {t.union.childStudying.buttons.find}
            </Button>
          </div>
        </div>
      )}

      <Form form={form} layout="vertical" preserve={false} requiredMark={false} className="cd-drawer-form">
        <div className="p-3 bg-gray-50 rounded border border-gray-200 mb-4">
          <span className="text-[11px] font-semibold text-gray-500 uppercase block mb-2">
            {t.union.childStudying.labels.info}
          </span>

          <Form.Item
            name="childName"
            label={<span className="text-[12px] font-semibold text-gray-600">{t.union.childStudying.labels.childName} <span className="text-red-500">*</span></span>}
            rules={[{ required: true, message: t.union.childStudying.dialog.childNameRequired }]}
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
                    form.setFieldsValue({
                      relationshipStt: selected.relationshipStt,
                      birthYear: selected.birthYear
                    })
                  }
                }}
                className="h-9"
              />
            )}
          </Form.Item>

          <Form.Item name="relationshipStt" hidden><Input /></Form.Item>

          <Form.Item name="birthYear" hidden><Input /></Form.Item>

          <Form.Item
            name="class"
            label={<span className="text-[12px] font-semibold text-gray-600">{t.union.childStudying.labels.class}</span>}
          >
            <Select options={lopOptions} placeholder={t.union.common.select} className="h-9" />
          </Form.Item>

          <Form.Item
            name="place"
            label={<span className="text-[12px] font-semibold text-gray-600">{t.union.childStudying.labels.place}</span>}
          >
            <Input placeholder={`${t.union.childStudying.labels.place}...`} className="h-9" />
          </Form.Item>

          <Form.Item
            name="remark"
            label={<span className="text-[12px] font-semibold text-gray-600">{t.union.childStudying.labels.note}</span>}
          >
            <Input.TextArea placeholder={`${t.union.childStudying.labels.note}...`} autoSize={{ minRows: 2, maxRows: 4 }} />
          </Form.Item>
        </div>
      </Form>
    </CDDrawer>
  )
}
