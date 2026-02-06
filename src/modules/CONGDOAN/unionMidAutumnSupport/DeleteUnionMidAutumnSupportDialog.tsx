import { useMutation } from '@tanstack/react-query'
import { deleteUnionMidAutumnSupportApi, type UnionMidAutumnSupport } from './api'
import { toast } from '@/components/ui/use-toast'
import { Button } from '@/components/ui/button'
import { useLanguage } from '@/shared/i18n/useLanguage'

interface Props {
  open: boolean
  onOpenChange: (open: boolean) => void
  onSuccess: () => void
  data: UnionMidAutumnSupport | null
}

export default function DeleteUnionMidAutumnSupportDialog({ open, onOpenChange, onSuccess, data }: Props) {
  const { t } = useLanguage()
  const mutation = useMutation({
    mutationFn: async () => {
      if (!data) return
      await deleteUnionMidAutumnSupportApi(
        data.person_ID,
        data.relationship_STT,
        new Date().getFullYear()
      )
    },
    onSuccess: () => {
      toast({
        title: t.union.common.success,
        description: t.union.common.deleteSuccess,
        variant: 'success',
      })
      onOpenChange(false)
      onSuccess()
    },
    onError: (error: any) => {
      const message = error?.response?.data?.messageVi || error?.response?.data?.message || t.union.common.deleteFailed
      toast({
        title: t.union.common.error,
        description: message,
        variant: 'destructive',
      })
    },
  })

  if (!open || !data) return null

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg p-4 w-80 shadow-lg">
        <h2 className="text-sm font-bold mb-3">{t.union.common.confirmDelete}</h2>
        <p className="text-xs text-gray-600 mb-4">
          {t.union.midAutumn.messages.confirmDeleteChild} <span className="font-semibold">{data.tenCon}</span>?
        </p>
        <div className="flex gap-2 justify-end">
          <Button
            size="sm"
            variant="outline"
            onClick={() => onOpenChange(false)}
            disabled={mutation.isPending}
          >
            {t.union.common.cancel}
          </Button>
          <Button
            size="sm"
            onClick={() => mutation.mutate()}
            disabled={mutation.isPending}
            className="!bg-red-600 hover:!bg-red-700"
          >
            {mutation.isPending ? t.union.common.deleting : t.union.common.delete}
          </Button>
        </div>
      </div>
    </div>
  )
}
