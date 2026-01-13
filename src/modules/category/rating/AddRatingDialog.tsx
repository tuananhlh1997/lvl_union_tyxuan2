import { useState, useRef, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog'
import { useToast } from '@/components/ui/use-toast'
import { useCreateRating } from './hooks'
import { useAuthStore } from '@/modules/auth/authStore'

interface AddRatingDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onSuccess: () => void
}

export default function AddRatingDialog({ open, onOpenChange, onSuccess }: AddRatingDialogProps) {
  const { toast } = useToast()
  const createRatingMutation = useCreateRating()
  const user = useAuthStore((s) => s.user)
  const [formData, setFormData] = useState({ rating_Serial_Key: '', rating_ID: '', rating_Name: '' })
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({})
  const ratingIdInputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (open) {
      setFormData({ rating_Serial_Key: '', rating_ID: '', rating_Name: '' })
      setFieldErrors({})
      createRatingMutation.reset()
      setTimeout(() => ratingIdInputRef.current?.focus(), 0)
    }
  }, [open])

  const validateForm = () => {
    const errors: Record<string, string> = {}
    if (!formData.rating_ID.trim()) errors.rating_ID = 'Mã loại bình bầu không được bỏ trống'
    if (!formData.rating_Name.trim()) errors.rating_Name = 'Tên loại bình bầu không được bỏ trống'
    setFieldErrors(errors)
    return Object.keys(errors).length === 0
  }

  const handleSubmit = async () => {
    if (!validateForm()) return
    try {
      await createRatingMutation.mutateAsync({
        rating_Serial_Key: formData.rating_Serial_Key,
        rating_ID: formData.rating_ID,
        rating_Name: formData.rating_Name,
        user_Serial_Key: user?.user_ID || '',
      })
      toast({
        title: 'Thành công',
        description: 'Thêm loại bình bầu thành công',
        variant: 'success',
      })
      onSuccess()
      onOpenChange(false)
    } catch (err) {
      const errorMsg = (err as any)?.response?.data?.messageVi || 'Thêm loại bình bầu thất bại'
      toast({
        title: 'Lỗi',
        description: errorMsg,
        variant: 'destructive',
      })
    }
  }

  return (
    <Dialog open={open}>
      <DialogContent className="sm:max-w-sm p-3" onEscapeKeyDown={() => onOpenChange(false)}>
        <DialogHeader className="pb-1">
          <DialogTitle className="text-base font-bold">Thêm Loại Bình Bầu</DialogTitle>
        </DialogHeader>

        <div className="space-y-2">
          <div>
            <label className="text-xs font-medium block mb-1 text-gray-700">Mã Loại Bình Bầu <span className="text-red-500">*</span></label>
            <input
              ref={ratingIdInputRef}
              type="text"
              placeholder="Mã loại bình bầu"
              value={formData.rating_ID}
              onChange={(e) => {
                setFormData({ ...formData, rating_ID: e.target.value })
                if (fieldErrors.rating_ID) setFieldErrors({ ...fieldErrors, rating_ID: '' })
              }}
              className={`w-full px-2 py-1.5 border rounded text-xs focus:outline-none focus:ring-1 ${
                fieldErrors.rating_ID 
                  ? 'border-red-500 focus:ring-red-500' 
                  : 'border-gray-300 focus:ring-gray-400'
              }`}
            />
            {fieldErrors.rating_ID && <p className="text-red-500 text-xs mt-0.5">{fieldErrors.rating_ID}</p>}
          </div>
          <div>
            <label className="text-xs font-medium block mb-1 text-gray-700">Tên Loại Bình Bầu <span className="text-red-500">*</span></label>
            <input
              type="text"
              placeholder="Tên loại bình bầu"
              value={formData.rating_Name}
              onChange={(e) => {
                setFormData({ ...formData, rating_Name: e.target.value })
                if (fieldErrors.rating_Name) setFieldErrors({ ...fieldErrors, rating_Name: '' })
              }}
              className={`w-full px-2 py-1.5 border rounded text-xs focus:outline-none focus:ring-1 ${
                fieldErrors.rating_Name 
                  ? 'border-red-500 focus:ring-red-500' 
                  : 'border-gray-300 focus:ring-gray-400'
              }`}
            />
            {fieldErrors.rating_Name && <p className="text-red-500 text-xs mt-0.5">{fieldErrors.rating_Name}</p>}
          </div>
        </div>
        <DialogFooter className="gap-2 pt-2">
          <Button variant="outline" size="sm" onClick={() => onOpenChange(false)} className="!h-8 !text-xs">
            Hủy
          </Button>
          <Button size="sm" onClick={handleSubmit} disabled={createRatingMutation.isPending} className="!bg-blue-600 hover:!bg-blue-700 !text-white !h-8 !text-xs">
            {createRatingMutation.isPending ? 'Đang thêm...' : 'Thêm'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
