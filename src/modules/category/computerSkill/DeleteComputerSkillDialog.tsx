import React from 'react'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog'
import { useToast } from '@/components/ui/use-toast'
import { useDeleteComputerSkill } from './hooks'
import type { ComputerSkill } from './api'
import { useLanguage } from '@/shared/i18n/useLanguage'

interface DeleteComputerSkillDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onSuccess: () => void
  data: ComputerSkill | null
}

export default function DeleteComputerSkillDialog({ open, onOpenChange, onSuccess, data }: DeleteComputerSkillDialogProps) {
  const { language, t } = useLanguage()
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
      onSuccess()
    } catch (err) {
      const errorMsg = language === 'vi' ? (err?.response?.data?.messageVi || err?.response?.data?.message) : (err?.response?.data?.message || err?.response?.data?.messageVi) || t.computerSkill.deleteFailed
      toast({
        title: t.computerSkill.error,
        description: errorMsg,
        variant: 'destructive',
      })
    }
  }

  if (!data) return null

  return (
    <Dialog open={open}>
      <DialogContent className="sm:max-w-sm p-3" onEscapeKeyDown={() => onOpenChange(false)}>
        <DialogHeader className="pb-1">
          <DialogTitle className="text-base font-bold">{t.computerSkill.confirmDelete}</DialogTitle>
        </DialogHeader>
        <p className="text-sm text-gray-700">
          {t.computerSkill.deleteMessage} <strong>{data?.computer_Skill_Name}</strong>?
        </p>
        <DialogFooter className="gap-2 pt-2">
          <Button variant="outline" size="sm" onClick={() => onOpenChange(false)} disabled={deleteMutation.isPending} className="!h-8 !text-xs">
            {t.computerSkill.cancel}
          </Button>
          <Button size="sm" variant="destructive" onClick={handleDelete} disabled={deleteMutation.isPending} className="!h-8 !text-xs">
            {deleteMutation.isPending ? t.computerSkill.deleting : t.computerSkill.delete}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
