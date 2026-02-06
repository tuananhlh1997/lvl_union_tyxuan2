import { useMutation } from '@tanstack/react-query'
import { deleteUnionChildWellStudyingApi, type UnionChildWellStudying } from './api'
import { toast } from '@/components/ui/use-toast'
import { Button } from '@/components/ui/button'
import { useLanguage } from '@/shared/i18n/useLanguage'

interface Props {
  open: boolean
  onOpenChange: (open: boolean) => void
  onSuccess: () => void
  data: UnionChildWellStudying | null
}

export default function DeleteUnionChildWellStudyingDialog({ open, onOpenChange, onSuccess, data }: Props) {
  const { t } = useLanguage()
  const mutation = useMutation({
    mutationFn: async () => {
      if (!data) return
      await deleteUnionChildWellStudyingApi({
        person_Serial_Key: data.person_ID,
        relationship_STT: data.relationship_STT,
        year: new Date().getFullYear().toString(),
      })
    },
    onSuccess: () => {
      toast({
        title: t.union.common.success,
        description: t.union.childStudying.dialog.successDelete,
        variant: 'success',
      })
      onOpenChange(false)
      onSuccess()
    },
    onError: () => {
      toast({
        title: t.union.common.error,
        description: t.union.childStudying.dialog.failDelete,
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
          {t.union.childStudying.dialog.deleteConfirm.replace('{name}', data.tenCon)}
        </p>
        <div className="flex gap-2 justify-end">
          <Button
            size="sm"
            variant="outline"
            onClick={() => onOpenChange(false)}
            disabled={mutation.isPending}
          >
            {t.union.childStudying.buttons.cancel}
          </Button>
          <Button
            size="sm"
            onClick={() => mutation.mutate()}
            disabled={mutation.isPending}
            className="!bg-red-600 hover:!bg-red-700"
          >
            {mutation.isPending ? t.union.childStudying.buttons.deleting : t.union.childStudying.buttons.delete}
          </Button>
        </div>
      </div>
    </div>
  )
}
