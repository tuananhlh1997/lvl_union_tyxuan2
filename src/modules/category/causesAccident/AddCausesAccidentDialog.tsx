import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog'
import { useToast } from '@/components/ui/use-toast'
import { useCreateCausesAccident, useTypeAccidents, useTypeAccidentDetails } from './hooks'
import { useAuthStore } from '@/modules/auth/authStore'
import { generateAccidentIdApi } from './api'
import { Combobox } from '@/components/ui/combobox'

interface AddCausesAccidentDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onSuccess: () => void
}

export default function AddCausesAccidentDialog({ open, onOpenChange, onSuccess }: AddCausesAccidentDialogProps) {
  const { toast } = useToast()
  const createMutation = useCreateCausesAccident()
  const user = useAuthStore((s) => s.user)
  const { data: typeAccidents = [] } = useTypeAccidents()
  const { data: typeDetails = [] } = useTypeAccidentDetails()
  const [formData, setFormData] = useState({ causes_Accident_ID: '', type_Accident: '', type_Accident_Detail: '', causes_Accident_Name: '', type_Job: '' })
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({})

  const typeOptions = typeAccidents.map(t => ({ value: t.key, label: `${t.key} - ${t.name}` }))
  const detailOptions = typeDetails.map(d => ({ value: d.key, label: `${d.key} - ${d.name}` }))

  useEffect(() => {
    if (open) {
      setFormData({ causes_Accident_ID: '', type_Accident: '', type_Accident_Detail: '', causes_Accident_Name: '', type_Job: '' })
      setFieldErrors({})
      createMutation.reset()
    }
  }, [open])

  useEffect(() => {
    const generateId = async () => {
      if (!formData.type_Accident) return
      
      // Chỉ generate khi: type khác 1 HOẶC (type = 1 VÀ có detail)
      const shouldGenerate = formData.type_Accident !== '1' || (formData.type_Accident === '1' && formData.type_Accident_Detail)
      if (!shouldGenerate) return
      
      try {
        const response = await generateAccidentIdApi({ 
          type_Accident: formData.type_Accident, 
          type_Accident_Detail: formData.type_Accident === '1' ? formData.type_Accident_Detail : '' 
        })
        setFormData(prev => ({ ...prev, causes_Accident_ID: response.data.data }))
      } catch (err) {
        console.error('Generate ID error:', err)
      }
    }
    generateId()
  }, [formData.type_Accident, formData.type_Accident_Detail])

  const validateForm = () => {
    const errors: Record<string, string> = {}
    if (!formData.causes_Accident_ID) errors.causes_Accident_ID = 'Mã không được bỏ trống'
    if (!formData.type_Accident) errors.type_Accident = 'Loại tai nạn không được bỏ trống'
    if (!formData.causes_Accident_Name) errors.causes_Accident_Name = 'Tên nguyên nhân không được bỏ trống'
    setFieldErrors(errors)
    return Object.keys(errors).length === 0
  }

  const handleSubmit = async () => {
    if (!validateForm()) return
    try {
      await createMutation.mutateAsync({ ...formData, user_ID: user?.user_ID || '' })
      toast({ title: 'Thành công', description: 'Thêm loại tai nạn lao động thành công', variant: 'success' })
      onSuccess()
      onOpenChange(false)
    } catch (err) {
      const errorMsg = (err as any)?.response?.data?.messageVi || 'Thêm loại tai nạn lao động thất bại'
      toast({ title: 'Lỗi', description: errorMsg, variant: 'destructive' })
    }
  }

  return (
    <Dialog open={open}>
      <DialogContent className="sm:max-w-md p-3" onEscapeKeyDown={() => onOpenChange(false)}>
        <DialogHeader className="pb-1">
          <DialogTitle className="text-base font-bold">Thêm Loại Tai Nạn Lao Động</DialogTitle>
        </DialogHeader>
        <div className="space-y-2">
          <div>
            <label className="text-xs font-medium block mb-1 text-gray-700">Loại Tai Nạn <span className="text-red-500">*</span></label>
            <Combobox
              options={typeOptions}
              value={formData.type_Accident}
              onValueChange={(value) => {
                setFormData({ ...formData, type_Accident: value, type_Accident_Detail: '', causes_Accident_ID: '' })
                if (fieldErrors.type_Accident) setFieldErrors({ ...fieldErrors, type_Accident: '' })
              }}
              placeholder="Chọn loại tai nạn"
              compact
            />
            {fieldErrors.type_Accident && <p className="text-red-500 text-xs mt-0.5">{fieldErrors.type_Accident}</p>}
          </div>
          {formData.type_Accident === '1' && (
            <div>
              <label className="text-xs font-medium block mb-1 text-gray-700">Chi Tiết <span className="text-red-500">*</span></label>
              <Combobox
                options={detailOptions}
                value={formData.type_Accident_Detail}
                onValueChange={(value) => setFormData({ ...formData, type_Accident_Detail: value })}
                placeholder="Chọn chi tiết"
                compact
              />
            </div>
          )}
          <div>
            <label className="text-xs font-medium block mb-1 text-gray-700">Mã</label>
            <input
              type="text"
              value={formData.causes_Accident_ID}
              disabled
              className="w-full px-2 py-1.5 border rounded text-xs bg-gray-100 text-gray-500 border-gray-300 cursor-not-allowed"
            />
          </div>
          <div>
            <label className="text-xs font-medium block mb-1 text-gray-700">Tên Nguyên Nhân <span className="text-red-500">*</span></label>
            <input
              type="text"
              placeholder="Tên nguyên nhân"
              value={formData.causes_Accident_Name}
              onChange={(e) => { setFormData({ ...formData, causes_Accident_Name: e.target.value }); if (fieldErrors.causes_Accident_Name) setFieldErrors({ ...fieldErrors, causes_Accident_Name: '' }) }}
              className={`w-full px-2 py-1.5 border rounded text-xs focus:outline-none focus:ring-1 ${fieldErrors.causes_Accident_Name ? 'border-red-500 focus:ring-red-500' : 'border-gray-300 focus:ring-gray-400'}`}
            />
            {fieldErrors.causes_Accident_Name && <p className="text-red-500 text-xs mt-0.5">{fieldErrors.causes_Accident_Name}</p>}
          </div>
          <div>
            <label className="text-xs font-medium block mb-1 text-gray-700">Loại Công Việc</label>
            <input
              type="text"
              placeholder="Loại công việc"
              value={formData.type_Job}
              onChange={(e) => setFormData({ ...formData, type_Job: e.target.value })}
              className="w-full px-2 py-1.5 border rounded text-xs focus:outline-none focus:ring-1 border-gray-300 focus:ring-gray-400"
            />
          </div>
        </div>
        <DialogFooter className="gap-2 pt-2">
          <Button variant="outline" size="sm" onClick={() => onOpenChange(false)} className="!h-8 !text-xs">Hủy</Button>
          <Button size="sm" onClick={handleSubmit} disabled={createMutation.isPending} className="!bg-blue-600 hover:!bg-blue-700 !text-white !h-8 !text-xs">
            {createMutation.isPending ? 'Đang thêm...' : 'Thêm'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
