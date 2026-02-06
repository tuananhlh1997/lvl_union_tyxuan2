import { Dialog, DialogContent, VisuallyHidden, DialogTitle } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { toast } from '@/components/ui/use-toast'
import { useMutation } from '@tanstack/react-query'
import { deleteUnionGoldHeartFundApi, type UnionGoldHeartFund } from './api'
import { useLanguage } from '@/shared/i18n/useLanguage'

interface DeleteUnionGoldHeartFundDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onSuccess: () => void
  data: UnionGoldHeartFund | null
}

export default function DeleteUnionGoldHeartFundDialog({ open, onOpenChange, onSuccess, data }: DeleteUnionGoldHeartFundDialogProps) {
  const { t } = useLanguage()
  const deleteMutation = useMutation({
    mutationFn: async () => {
      if (!data) return
      return deleteUnionGoldHeartFundApi(data.person_ID, data.month_Year)
    },
    onSuccess: () => {
      toast({
        title: t.union.common.success,
        description: t.union.dialog.deleteSuccess,
        variant: 'success',
      })
      onSuccess()
      onOpenChange(false)
    },
    onError: () => {
      toast({
        title: t.union.common.error,
        description: t.union.dialog.deleteFailed,
        variant: 'destructive',
      })
    },
  })

  const handleDelete = () => {
    deleteMutation.mutate()
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[280px] p-0 gap-0 border-0 shadow-lg rounded-lg overflow-hidden" aria-describedby={undefined}>
        <VisuallyHidden><DialogTitle>{t.union.dialog.deleteTitle}</DialogTitle></VisuallyHidden>
        <div className="p-4 text-center">
          <h3 className="text-sm font-semibold text-gray-800 mb-1">{t.union.dialog.deleteTitle}</h3>
          <p className="text-xs text-gray-500">{t.union.dialog.deleteConfirm}</p>
          <p className="text-sm font-medium text-red-600 mt-2">
            "{data ? `${data.person_ID} - ${data.person_Name} (${data.month_Year})` : ''}"
          </p>
        </div>

        <div className="flex gap-2 px-4 pb-4">
          <Button
            variant="outline"
            size="sm"
            onClick={() => onOpenChange(false)}
            disabled={deleteMutation.isPending}
            className="flex-1 h-8 text-xs"
          >
            {t.union.common.cancel}
          </Button>
          <Button
            size="sm"
            onClick={handleDelete}
            disabled={deleteMutation.isPending}
            className="flex-1 h-8 text-xs !bg-red-500 hover:!bg-red-600 !text-white"
          >
            {deleteMutation.isPending ? t.union.common.deleting : t.union.common.delete}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}
