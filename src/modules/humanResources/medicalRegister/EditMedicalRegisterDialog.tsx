import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog'
import { useToast } from '@/components/ui/use-toast'
import { useUpdateMedicalRegister, useMedicalPlaces } from './medicalRegisterHooks'
import type { MedicalRegister } from './medicalRegisterApi'
import { Combobox } from '@/components/ui/combobox'
import { useAuthStore } from '@/modules/auth/authStore'

interface EditMedicalRegisterDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onSuccess: () => void
  data: MedicalRegister | null
}

export default function EditMedicalRegisterDialog({ open, onOpenChange, onSuccess, data }: EditMedicalRegisterDialogProps) {
  const { toast } = useToast()
  const updateMutation = useUpdateMedicalRegister()
  const { data: medicalPlaces = [] } = useMedicalPlaces()
  const user = useAuthStore((s) => s.user)
  const [medicalPlaceId, setMedicalPlaceId] = useState('')
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({})

  const medicalPlaceOptions = medicalPlaces.map((place) => ({
    value: place.medical_Place_ID,
    label: `${place.medical_Place_ID} - ${place.medical_Place_Name}`,
  }))

  useEffect(() => {
    if (data && open) {
      setMedicalPlaceId(data.medical_Place_ID || '')
      setFieldErrors({})
      updateMutation.reset()
    }
  }, [data, open])

  const validateForm = () => {
    const errors: Record<string, string> = {}
    if (!medicalPlaceId.trim()) errors.medicalPlaceId = 'Mã nơi KCB không được bỏ trống'
    setFieldErrors(errors)
    return Object.keys(errors).length === 0
  }

  const handleSubmit = async () => {
    if (!validateForm() || !data) return

    try {
      await updateMutation.mutateAsync({
        personId: data.person_ID,
        data: {
          medical_Place_ID: medicalPlaceId,
          user_Serial_key: user?.user_ID || '',
        },
      })
      toast({
        title: 'Thành công',
        description: 'Cập nhật thành công',
        variant: 'success',
      })
      onOpenChange(false)
      onSuccess()
    } catch (err) {
      const errorMsg = (err as any)?.response?.data?.messageVi || 'Cập nhật thất bại'
      toast({
        title: 'Lỗi',
        description: errorMsg,
        variant: 'destructive',
      })
    }
  }

  if (!data) return null

  return (
    <Dialog open={open}>
      <DialogContent className="max-w-md max-h-[90vh] overflow-y-auto p-3" onEscapeKeyDown={() => onOpenChange(false)} aria-describedby={undefined}>
        <DialogHeader className="pb-1">
          <DialogTitle className="text-base font-bold">Cập nhật nơi KCB</DialogTitle>
        </DialogHeader>
        <div className="space-y-1.5">
          <div>
            <label className="text-xs font-medium block mb-0.5">Mã NV</label>
            <input
              type="text"
              value={data.person_ID}
              disabled
              className="w-full px-2 py-1 border rounded text-xs bg-gray-100 text-gray-500 cursor-not-allowed border-gray-300"
            />
          </div>
          <div>
            <label className="text-xs font-medium block mb-0.5">Họ tên</label>
            <input
              type="text"
              value={data.person_Name}
              disabled
              className="w-full px-2 py-1 border rounded text-xs bg-gray-100 text-gray-500 cursor-not-allowed border-gray-300"
            />
          </div>
          <div>
            <label className="text-xs font-medium block mb-0.5">Nơi KCB <span className="text-red-500">*</span></label>
            <Combobox
              options={medicalPlaceOptions}
              value={medicalPlaceId}
              onValueChange={(value) => {
                setMedicalPlaceId(value)
                if (fieldErrors.medicalPlaceId) setFieldErrors({ ...fieldErrors, medicalPlaceId: '' })
              }}
              placeholder="Chọn nơi KCB"
              compact
            />
            {fieldErrors.medicalPlaceId && <p className="text-red-500 text-xs mt-0.5">{fieldErrors.medicalPlaceId}</p>}
          </div>
        </div>
        <DialogFooter className="gap-2 pt-2">
          <Button variant="outline" size="sm" onClick={() => onOpenChange(false)} className="!h-8 !text-xs">
            Hủy
          </Button>
          <Button size="sm" onClick={handleSubmit} disabled={updateMutation.isPending} className="!bg-blue-600 hover:!bg-blue-700 !text-white !h-8 !text-xs">
            {updateMutation.isPending ? 'Đang cập nhật...' : 'Cập nhật'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
