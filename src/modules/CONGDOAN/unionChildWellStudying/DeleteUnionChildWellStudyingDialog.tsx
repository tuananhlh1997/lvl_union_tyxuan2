import { useMutation } from '@tanstack/react-query'
import { deleteUnionChildWellStudyingApi, type UnionChildWellStudying } from './api'
import { Modal, Button, App } from 'antd'
import { useLanguage } from '@/shared/i18n/useLanguage'

interface Props {
  open: boolean
  onOpenChange: (open: boolean) => void
  onSuccess: () => void
  data: UnionChildWellStudying | null
}

export default function DeleteUnionChildWellStudyingDialog({ open, onOpenChange, onSuccess, data }: Props) {
  const { t } = useLanguage()
  const { message } = App.useApp()

  const mutation = useMutation({
    mutationFn: async () => {
      if (!data) return
      await deleteUnionChildWellStudyingApi({
        personSerialKey: data.personId,
        relationshipStt: data.relationshipStt,
        year: new Date().getFullYear().toString(),
      })
    },
    onSuccess: () => {
      message.success(t.union.childStudying.dialog.successDelete)
      onOpenChange(false)
      onSuccess()
    },
    onError: (error: any) => {
      message.error(error?.response?.data?.messageVi || t.union.childStudying.dialog.failDelete)
    },
  })

  return (
    <Modal
      title={<span className="text-[15px] font-bold text-gray-800">{t.union.common.confirmDelete}</span>}
      open={open}
      onCancel={() => onOpenChange(false)}
      footer={[
        <Button key="cancel" onClick={() => onOpenChange(false)} disabled={mutation.isPending}>
          {t.union.childStudying.buttons.cancel}
        </Button>,
        <Button
          key="delete"
          danger
          type="primary"
          onClick={() => mutation.mutate()}
          loading={mutation.isPending}
          className="bg-red-600 border-red-600"
        >
          {t.union.childStudying.buttons.delete}
        </Button>,
      ]}
      width={400}
      centered
      destroyOnClose
    >
      <div className="py-2">
        <p className="text-[13px] text-gray-600 m-0 leading-relaxed">
          {t.union.childStudying.dialog.deleteConfirm.replace('{name}', data?.childName || '')}
        </p>
      </div>
    </Modal>
  )
}
