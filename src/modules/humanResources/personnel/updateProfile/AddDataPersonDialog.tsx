import { useState } from 'react'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { useToast } from '@/components/ui/use-toast'
import type { DataPerson } from './api'

interface AddDataPersonDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onSuccess?: () => void
}

export default function AddDataPersonDialog({ open, onOpenChange, onSuccess }: AddDataPersonDialogProps) {
  const { toast } = useToast()
  const [activeTab, setActiveTab] = useState<'basic' | 'work'>('basic')
  const [formData, setFormData] = useState<Partial<DataPerson>>({
    person_ID: '',
    person_Name: '',
    nV_GIOITINH: true,
  })
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({})

  const validateForm = () => {
    const errors: Record<string, string> = {}
    if (!formData.person_ID?.trim()) errors.person_ID = 'Mã NV không được bỏ trống'
    if (!formData.person_Name?.trim()) errors.person_Name = 'Họ tên không được bỏ trống'
    setFieldErrors(errors)
    return Object.keys(errors).length === 0
  }

  const handleSubmit = async () => {
    if (!validateForm()) return
    try {
      console.log('Form data:', formData)
      onOpenChange(false)
      onSuccess?.()
      toast({ title: 'Thành công', description: 'Thêm nhân viên thành công', variant: 'success' })
    } catch (err) {
      toast({ title: 'Lỗi', description: 'Thêm nhân viên thất bại', variant: 'destructive' })
    }
  }

  return (
    <Dialog open={open}>
      <DialogContent className="sm:max-w-5xl p-2" onEscapeKeyDown={() => onOpenChange(false)}>
        <DialogHeader className="pb-0.5">
          <DialogTitle className="text-sm font-bold">Thêm Nhân Viên</DialogTitle>
          <DialogDescription className="sr-only">Thêm thông tin nhân viên mới</DialogDescription>
        </DialogHeader>

        <div className="flex gap-1 border-b">
          <button onClick={() => setActiveTab('basic')} className={`px-3 py-1.5 text-xs font-medium ${activeTab === 'basic' ? 'border-b-2 border-blue-600 text-blue-600' : 'text-gray-600'}`}>Thông tin cơ bản</button>
          <button onClick={() => setActiveTab('work')} className={`px-3 py-1.5 text-xs font-medium ${activeTab === 'work' ? 'border-b-2 border-blue-600 text-blue-600' : 'text-gray-600'}`}>Công việc & Hợp đồng</button>
        </div>

        <div className="space-y-2 max-h-[65vh] overflow-y-auto">
          {activeTab === 'basic' ? (
            <>
              <div className="bg-gray-50 p-2 rounded">
                <h3 className="text-xs font-bold mb-2">Thông tin cá nhân</h3>
                <div className="grid grid-cols-3 gap-2">
                  <div>
                    <label className="text-xs font-medium block mb-0.5">Mã NV <span className="text-red-500">*</span></label>
                    <input type="text" value={formData.person_ID} onChange={(e) => setFormData({ ...formData, person_ID: e.target.value })} className="w-full px-2 py-1 border rounded text-xs" />
                  </div>
                  <div>
                    <label className="text-xs font-medium block mb-0.5">Họ tên <span className="text-red-500">*</span></label>
                    <input type="text" value={formData.person_Name} onChange={(e) => setFormData({ ...formData, person_Name: e.target.value })} className="w-full px-2 py-1 border rounded text-xs" />
                  </div>
                  <div>
                    <label className="text-xs font-medium block mb-0.5">Giới tính</label>
                    <select value={formData.nV_GIOITINH ? 'true' : 'false'} onChange={(e) => setFormData({ ...formData, nV_GIOITINH: e.target.value === 'true' })} className="w-full px-2 py-1 border rounded text-xs">
                      <option value="true">Nam</option>
                      <option value="false">Nữ</option>
                    </select>
                  </div>
                </div>
              </div>
            </>
          ) : (
            <div className="bg-gray-50 p-2 rounded">
              <h3 className="text-xs font-bold mb-2">Công việc</h3>
              <p className="text-xs text-gray-500">Nội dung tab công việc...</p>
            </div>
          )}
        </div>

        <DialogFooter className="gap-2 pt-1">
          <Button variant="outline" size="sm" onClick={() => onOpenChange(false)} className="!h-7 !text-xs">Hủy</Button>
          <Button size="sm" onClick={handleSubmit} className="!h-7 !text-xs">Thêm</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
