import { useMutation } from '@tanstack/react-query'
import { deleteUnionMidAutumnSupportApi, type UnionMidAutumnSupport } from './api'
import { Modal, Button, App } from 'antd'
import { useLanguage } from '@/shared/i18n/useLanguage'

interface Props {
  open: boolean
  onOpenChange: (open: boolean) => void
  onSuccess: () => void
  data: UnionMidAutumnSupport | null
  year?: string
}

export default function DeleteUnionMidAutumnSupportDialog({ open, onOpenChange, onSuccess, data, year }: Props) {
  const { t } = useLanguage()
  const { message } = App.useApp()

  const mutation = useMutation({
    mutationFn: async () => {
      if (!data) return
      await deleteUnionMidAutumnSupportApi(
        data.personId,
        data.relationshipStt,
        Number(year) || new Date().getFullYear()
      )
    },
    onSuccess: () => {
      message.success(t.union.common.deleteSuccess)
      onOpenChange(false)
      onSuccess()
    },
    onError: (error: any) => {
      message.error(error?.response?.data?.messageVi || t.union.common.deleteFailed)
    },
  })

  return (
    <Modal
      title={<span className="text-[15px] font-bold text-gray-800">{t.union.common.confirmDelete}</span>}
      open={open}
      onCancel={() => onOpenChange(false)}
      footer={[
        <Button key="cancel" onClick={() => onOpenChange(false)} disabled={mutation.isPending}>
          {t.union.common.cancel}
        </Button>,
        <Button
          key="delete"
          danger
          type="primary"
          onClick={() => mutation.mutate()}
          loading={mutation.isPending}
          className="bg-red-600 border-red-600"
        >
          {t.union.common.delete}
        </Button>,
      ]}
      width={400}
      centered
      destroyOnClose
    >
      <div className="py-2">
        <p className="text-[13px] text-gray-600 m-0 leading-relaxed">
          {t.union.midAutumn.messages.confirmDeleteChild} <span className="font-bold text-gray-900">{data?.childName}</span>?
        </p>
      </div>
    </Modal>
  )
}
