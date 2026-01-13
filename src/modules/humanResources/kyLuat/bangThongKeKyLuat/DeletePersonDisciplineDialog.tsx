import React from 'react'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from '@/components/ui/dialog'
import { useToast } from '@/components/ui/use-toast'
import { useDeletePersonDiscipline } from './hooks'
import { type PersonDiscipline } from './api'

interface DeletePersonDisciplineDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onSuccess: () => void
  isDark?: boolean
  data: PersonDiscipline | null
}

export default function DeletePersonDisciplineDialog({ open, onOpenChange, onSuccess, isDark = false, data }: DeletePersonDisciplineDialogProps) {
  const { toast } = useToast()
  const deleteMutation = useDeletePersonDiscipline()

  const handleDelete = async () => {
    if (!data) return
    try {
      const disciplineStartDate = data.ngaybdthihanhkl.split('T')[0]
      await deleteMutation.mutateAsync({
        personSerialKey: data.sothe,
        disciplineStartDate: disciplineStartDate,
      })
      onOpenChange(false)
      await onSuccess()
      toast({
        title: 'Thành công',
        description: 'Xóa kỷ luật thành công',
        variant: 'success',
      })
    } catch (err) {
      const errorMsg = (err as any)?.response?.data?.messageVi || 'Xóa kỷ luật thất bại'
      toast({
        title: 'Lỗi',
        description: errorMsg,
        variant: 'destructive',
      })
    }
  }

  return (
    <Dialog open={open}>
      <DialogContent className="sm:max-w-md p-6" onEscapeKeyDown={() => onOpenChange(false)} style={isDark ? { backgroundColor: '#1f2937', borderColor: '#374151' } : {}}>
        <DialogHeader>
          <DialogTitle style={isDark ? { color: '#ffffff' } : {}} className="text-lg font-bold">Xác nhận xóa</DialogTitle>
          <DialogDescription className="sr-only">Xác nhận xóa kỷ luật nhân viên</DialogDescription>
        </DialogHeader>
        <p className={`text-sm ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
          Bạn có chắc chắn muốn xóa kỷ luật của <strong>{data?.hoten}</strong>?
        </p>
        <DialogFooter className="gap-2">
          <Button variant="outline" size="sm" onClick={() => onOpenChange(false)} disabled={deleteMutation.isPending}>
            Hủy
          </Button>
          <Button size="sm" variant="destructive" onClick={handleDelete} disabled={deleteMutation.isPending}>
            {deleteMutation.isPending ? 'Đang xóa...' : 'Xóa'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
