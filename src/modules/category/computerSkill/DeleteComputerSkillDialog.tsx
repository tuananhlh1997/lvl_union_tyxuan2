import React from 'react'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, VisuallyHidden, DialogTitle } from '@/components/ui/dialog'
import { useToast } from '@/components/ui/use-toast'
import { useDeleteComputerSkill } from './hooks'
import { useLanguage } from '@/shared/i18n/useLanguage'
import type { ComputerSkill } from './api'

interface DeleteComputerSkillDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onSuccess: (deletedId: string) => void
  data: ComputerSkill | null
}

export default function DeleteComputerSkillDialog({ open, onOpenChange, onSuccess, data }: DeleteComputerSkillDialogProps) {
  const { t } = useLanguage()
  const { toast } = useToast()
  const deleteMutation = useDeleteComputerSkill()

  const handleDelete = async () => {
    if (!data) return
    try {
      await deleteMutation.mutateAsync(data.computer_Skill_ID)
      toast({
        title: t.computerSkill.success,
        description: t.computerSkill.deleteSuccess,
        variant: 'success',
      })
      onOpenChange(false)
      // Trả về ID đã xóa để optimistic update
      onSuccess(data.computer_Skill_ID)
    } catch (err) {
      const errorMsg = (err as any)?.response?.data?.messageVi || (err as any)?.response?.data?.message || t.computerSkill.deleteFailed
      if (errorMsg) {
        toast({
          title: t.computerSkill.error,
          description: errorMsg,
          variant: 'destructive',
        })
      }
    }
  }

  if (!data) return null

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[280px] p-0 gap-0 border-0 shadow-lg rounded-lg overflow-hidden" aria-describedby={undefined}>
        <VisuallyHidden><DialogTitle>{t.computerSkill.confirmDelete}</DialogTitle></VisuallyHidden>

        {/* Content - Compact */}
        <div className="p-4 text-center">
          <h3 className="text-sm font-semibold text-gray-800 mb-1">{t.computerSkill.confirmDelete}</h3>
          <p className="text-xs text-gray-500">{t.computerSkill.deleteMessage}</p>
          <p className="text-sm font-medium text-red-600 mt-2">"{data.computer_Skill_Name}"</p>
        </div>

        {/* Actions - Compact */}
        <div className="flex gap-2 px-4 pb-4">
          <Button
            variant="outline"
            size="sm"
            onClick={() => onOpenChange(false)}
            disabled={deleteMutation.isPending}
            className="flex-1 h-8 text-xs"
          >
            {t.computerSkill.cancel}
          </Button>
          <Button
            size="sm"
            onClick={handleDelete}
            disabled={deleteMutation.isPending}
            className="flex-1 h-8 text-xs !bg-red-500 hover:!bg-red-600 !text-white"
          >
            {deleteMutation.isPending ? t.computerSkill.deleting : t.computerSkill.delete}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}
