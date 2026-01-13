import { useState, useRef, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog'
import { useToast } from '@/components/ui/use-toast'
import { useCreateMedicalPlace } from './medicalRegisterHooks'

interface AddMedicalPlaceDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onSuccess: () => void
}

export default function AddMedicalPlaceDialog({ open, onOpenChange, onSuccess }: AddMedicalPlaceDialogProps) {
  const { toast } = useToast()
  const createMutation = useCreateMedicalPlace()
  const [formData, setFormData] = useState({
    medical_Place_ID: '',
    medical_Place_Name: '',
  })
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({})
  const idInputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (open) {
      setFormData({ medical_Place_ID: '', medical_Place_Name: '' })
      setFieldErrors({})
      createMutation.reset()
      setTimeout(() => idInputRef.current?.focus(), 0)
    }
  }, [open])

  const validateForm = () => {
    const errors: Record<string, string> = {}
    if (!formData.medical_Place_ID.trim()) errors.medical_Place_ID = 'Mã nơi KCB không được bỏ trống'
    if (!formData.medical_Place_Name.trim()) errors.medical_Place_Name = 'Tên nơi KCB không được bỏ trống'
    setFieldErrors(errors)
    return Object.keys(errors).length === 0
  }

  const handleSubmit = async () => {
    if (!validateForm()) return
    try {
      await createMutation.mutateAsync(formData)
      toast({
        title: 'Thành công',
        description: 'Thêm nơi KCB thành công',
        variant: 'success',
      })
      onOpenChange(false)
      onSuccess()
    } catch (err) {
      const errorMsg = (err as any)?.response?.data?.messageVi || 'Thêm nơi KCB thất bại'
      toast({
        title: 'Lỗi',
        description: errorMsg,
        variant: 'destructive',
      })
    }
  }

  return (
    <Dialog open={open}>
      <DialogContent className="max-w-md p-3" onEscapeKeyDown={() => onOpenChange(false)} aria-describedby={undefined}>
        <DialogHeader className="pb-1">
          <DialogTitle className="text-base font-bold">Thêm Nơi KCB</DialogTitle>
        </DialogHeader>

        <div className="space-y-1.5">
          <div>
            <label className="text-xs font-medium block mb-0.5">Mã Nơi KCB <span className="text-red-500">*</span></label>
            <input
              ref={idInputRef}
              type="text"
              value={formData.medical_Place_ID}
              onChange={(e) => {
                setFormData({ ...formData, medical_Place_ID: e.target.value })
                if (fieldErrors.medical_Place_ID) setFieldErrors({ ...fieldErrors, medical_Place_ID: '' })
              }}
              className={`w-full px-2 py-1 border rounded text-xs focus:outline-none focus:ring-1 ${
                fieldErrors.medical_Place_ID ? 'border-red-500 focus:ring-red-500' : 'border-gray-300 focus:ring-gray-400'
              }`}
            />
            {fieldErrors.medical_Place_ID && <p className="text-red-500 text-xs mt-0.5">{fieldErrors.medical_Place_ID}</p>}
          </div>
          <div>
            <label className="text-xs font-medium block mb-0.5">Tên Nơi KCB <span className="text-red-500">*</span></label>
            <input
              type="text"
              value={formData.medical_Place_Name}
              onChange={(e) => {
                setFormData({ ...formData, medical_Place_Name: e.target.value })
                if (fieldErrors.medical_Place_Name) setFieldErrors({ ...fieldErrors, medical_Place_Name: '' })
              }}
              className={`w-full px-2 py-1 border rounded text-xs focus:outline-none focus:ring-1 ${
                fieldErrors.medical_Place_Name ? 'border-red-500 focus:ring-red-500' : 'border-gray-300 focus:ring-gray-400'
              }`}
            />
            {fieldErrors.medical_Place_Name && <p className="text-red-500 text-xs mt-0.5">{fieldErrors.medical_Place_Name}</p>}
          </div>
        </div>

        <DialogFooter className="gap-2 pt-2">
          <Button variant="outline" size="sm" onClick={() => onOpenChange(false)} className="!h-8 !text-xs">
            Hủy
          </Button>
          <Button size="sm" onClick={handleSubmit} disabled={createMutation.isPending} className="!bg-blue-600 hover:!bg-blue-700 !text-white !h-8 !text-xs">
            {createMutation.isPending ? 'Đang thêm...' : 'Thêm'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
