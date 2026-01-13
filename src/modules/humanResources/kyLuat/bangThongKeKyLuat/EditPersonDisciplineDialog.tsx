import React, { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from '@/components/ui/dialog'
import { useToast } from '@/components/ui/use-toast'
import { useUpdatePersonDiscipline, useTypeDisciplines, useReasonDisciplines } from './hooks'
import { useAuthStore } from '@/modules/auth/authStore'
import { type PersonDiscipline } from './api'

interface EditPersonDisciplineDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onSuccess: () => void
  isDark?: boolean
  data: PersonDiscipline | null
}

export default function EditPersonDisciplineDialog({ open, onOpenChange, onSuccess, isDark = false, data }: EditPersonDisciplineDialogProps) {
  const { toast } = useToast()
  const updateMutation = useUpdatePersonDiscipline()
  const user = useAuthStore((s) => s.user)
  const { data: typeDisciplines = [] } = useTypeDisciplines()
  const { data: reasonDisciplines = [] } = useReasonDisciplines()
  
  const [formData, setFormData] = useState({
    sothe: '',
    hoten: '',
    donvi: '',
    soqd: '',
    ngaybdkl: '',
    ngayktkl: '',
    ngaybdthihanhkl: '',
    ngayktthihanhkl: '',
    hinhthuckl: '',
    hinhthucklID: '',
    nguyennhankl: '',
    nguyennhanklID: '',
    lydo: '',
    lydotw: '',
    viphamnqld: '',
    viphamnqldtw: '',
    iS_TAMHOAN: false,
    ngaybdtamhoan: '',
    ngaykttamhoan: '',
  })
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({})

  useEffect(() => {
    if (open && data) {
      const selectedType = typeDisciplines.find((t: any) => t.discipline_Name === data.hinhthuckl)
      const selectedReason = reasonDisciplines.find((r: any) => r.reason_Name === data.nguyennhankl)
      
      setFormData({
        sothe: data.sothe,
        hoten: data.hoten,
        donvi: data.donvi,
        soqd: data.soqd,
        ngaybdkl: data.ngaybdkl ? data.ngaybdkl.split('T')[0] : '',
        ngayktkl: data.ngayktkl ? data.ngayktkl.split('T')[0] : '',
        ngaybdthihanhkl: data.ngaybdthihanhkl ? data.ngaybdthihanhkl.split('T')[0] : '',
        ngayktthihanhkl: data.ngayktthihanhkl ? data.ngayktthihanhkl.split('T')[0] : '',
        hinhthuckl: data.hinhthuckl,
        hinhthucklID: selectedType?.discipline_ID || '',
        nguyennhankl: data.nguyennhankl,
        nguyennhanklID: selectedReason?.reason_ID || '',
        lydo: data.lydo,
        lydotw: data.lydotw,
        viphamnqld: data.viphamnqld,
        viphamnqldtw: data.viphamnqldtw,
        iS_TAMHOAN: data.iS_TAMHOAN === 'True',
        ngaybdtamhoan: data.ngaybdtamhoan ? data.ngaybdtamhoan.split('T')[0] : '',
        ngaykttamhoan: data.ngaykttamhoan ? data.ngaykttamhoan.split('T')[0] : '',
      })
      setFieldErrors({})
      updateMutation.reset()
    }
  }, [open, data, typeDisciplines, reasonDisciplines])

  const validateForm = () => {
    const errors: Record<string, string> = {}
    if (!formData.soqd.trim()) errors.soqd = 'Số QĐ không được bỏ trống'
    if (!formData.ngaybdkl) errors.ngaybdkl = 'Ngày BD KL không được bỏ trống'
    if (!formData.ngaybdthihanhkl) errors.ngaybdthihanhkl = 'Ngày BD thi hành KL không được bỏ trống'
    if (!formData.hinhthuckl) errors.hinhthuckl = 'Hình thức KL không được bỏ trống'
    setFieldErrors(errors)
    return Object.keys(errors).length === 0
  }

  const handleSubmit = async () => {
    if (!validateForm()) return
    try {
      const disciplineStartDate = data!.ngaybdthihanhkl.split('T')[0];
      
      const requestBody = {
        discipline_ID: formData.hinhthucklID,
        discipline_End_Date: formData.ngayktkl ? new Date(formData.ngayktkl).toISOString() : null,
        reason_ID: formData.nguyennhanklID,
        discipline_Content: formData.lydo || null,
        decided_Date: new Date(formData.ngaybdthihanhkl).toISOString(),
        decided_Number: formData.soqd,
        user_ID: user?.user_ID || '',
        disciplinary_Dismissal: formData.viphamnqld || null,
        disciplinary_Dismissal_TW: formData.viphamnqldtw || null,
        violation_Regulations: formData.viphamnqld || null,
        violation_Regulations_TW: formData.viphamnqldtw || null,
        discipline_Content_TW: formData.lydotw || null,
        decided_End_Date: formData.ngayktthihanhkl ? new Date(formData.ngayktthihanhkl).toISOString() : null,
        is_Suspension: formData.iS_TAMHOAN,
        suspension_Start_Date: formData.iS_TAMHOAN && formData.ngaybdtamhoan ? new Date(formData.ngaybdtamhoan).toISOString() : null,
        suspension_End_Date: formData.iS_TAMHOAN && formData.ngaykttamhoan ? new Date(formData.ngaykttamhoan).toISOString() : null,
      };
      
      await updateMutation.mutateAsync({
        personSerialKey: formData.sothe,
        disciplineStartDate: disciplineStartDate,
        data: requestBody
      })
      onOpenChange(false)
      await onSuccess()
      toast({
        title: 'Thành công',
        description: 'Cập nhật nhân viên kỷ luật thành công',
        variant: 'success',
      })
    } catch (err) {
      const errorMsg = (err as any)?.response?.data?.messageVi || 'Cập nhật nhân viên kỷ luật thất bại'
      toast({
        title: 'Lỗi',
        description: errorMsg,
        variant: 'destructive',
      })
    }
  }

  return (
    <Dialog open={open}>
      <DialogContent className="sm:max-w-4xl p-2" onEscapeKeyDown={() => onOpenChange(false)} style={isDark ? { backgroundColor: '#1f2937', borderColor: '#374151' } : {}}>
        <DialogHeader className="pb-0.5">
          <DialogTitle style={isDark ? { color: '#ffffff' } : {}} className="text-sm font-bold">Sửa Nhân Viên Kỷ Luật</DialogTitle>
          <DialogDescription className="sr-only">Sửa thông tin nhân viên kỷ luật</DialogDescription>
        </DialogHeader>

        <div className="space-y-2 max-h-[70vh] overflow-y-auto">
          {/* Thông tin nhân viên */}
          <div className="grid grid-cols-3 gap-2">
            <div>
              <label className={`text-xs font-medium block mb-0.5 ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>Số thẻ</label>
              <input type="text" value={formData.sothe} disabled className={`w-full px-2 py-1 border rounded text-xs bg-gray-100 cursor-not-allowed ${isDark ? 'border-gray-600 text-gray-500' : 'border-gray-300 text-gray-500'}`} />
            </div>
            <div>
              <label className={`text-xs font-medium block mb-0.5 ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>Họ tên</label>
              <input type="text" value={formData.hoten} disabled className={`w-full px-2 py-1 border rounded text-xs bg-gray-100 cursor-not-allowed ${isDark ? 'border-gray-600 text-gray-500' : 'border-gray-300 text-gray-500'}`} />
            </div>
            <div>
              <label className={`text-xs font-medium block mb-0.5 ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>Đơn vị</label>
              <input type="text" value={formData.donvi} disabled className={`w-full px-2 py-1 border rounded text-xs bg-gray-100 cursor-not-allowed ${isDark ? 'border-gray-600 text-gray-500' : 'border-gray-300 text-gray-500'}`} />
            </div>
          </div>

          {/* Thông tin kỷ luật */}
          <div className="grid grid-cols-3 gap-2">
            <div>
              <label className={`text-xs font-medium block mb-0.5 ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>Hình thức KL <span className="text-red-500">*</span></label>
              <select value={formData.hinhthuckl} disabled className={`w-full px-2 py-1 border rounded text-xs bg-gray-100 cursor-not-allowed ${isDark ? 'border-gray-600 text-gray-500' : 'border-gray-300 text-gray-500'}`}>
                <option value="">Chọn hình thức KL</option>
                {typeDisciplines.map((type: any) => (<option key={type.discipline_ID} value={type.discipline_Name}>{type.discipline_Name}</option>))}
              </select>
            </div>
            <div>
              <label className={`text-xs font-medium block mb-0.5 ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>Số QĐ <span className="text-red-500">*</span></label>
              <input type="text" placeholder="Số QĐ" value={formData.soqd} onChange={(e) => { setFormData({ ...formData, soqd: e.target.value }); if (fieldErrors.soqd) setFieldErrors({ ...fieldErrors, soqd: '' }); }} className={`w-full px-2 py-1 border rounded text-xs focus:outline-none focus:ring-1 ${fieldErrors.soqd ? 'border-red-500 focus:ring-red-500' : isDark ? 'border-gray-600 bg-gray-700 text-gray-100 focus:ring-gray-500' : 'border-gray-300 focus:ring-gray-400'}`} />
              {fieldErrors.soqd && <p className="text-red-500 text-xs mt-0.5">{fieldErrors.soqd}</p>}
            </div>
            <div>
              <label className={`text-xs font-medium block mb-0.5 ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>Nguyên nhân KL</label>
              <select value={formData.nguyennhankl} onChange={(e) => { const selectedReason = reasonDisciplines.find((r: any) => r.reason_Name === e.target.value); setFormData({ ...formData, nguyennhankl: e.target.value, nguyennhanklID: selectedReason?.reason_ID || '' }); }} className={`w-full px-2 py-1 border rounded text-xs focus:outline-none focus:ring-1 ${isDark ? 'border-gray-600 bg-gray-700 text-gray-100 focus:ring-gray-500' : 'border-gray-300 focus:ring-gray-400'}`}>
                <option value="">Chọn nguyên nhân KL</option>
                {reasonDisciplines.map((reason: any) => (<option key={reason.reason_ID} value={reason.reason_Name}>{reason.reason_Name}</option>))}
              </select>
            </div>
          </div>

          {/* Ngày kỷ luật */}
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className={`text-xs font-medium block mb-0.5 ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>Ngày BD KL <span className="text-red-500">*</span></label>
              <input type="date" value={formData.ngaybdkl} onChange={(e) => { 
                const newFormData = { ...formData, ngaybdkl: e.target.value };
                if (e.target.value) {
                  const startDate = new Date(e.target.value);
                  const endDate = new Date(startDate);
                  if (formData.hinhthuckl === 'Khiển trách bằng văn bản') {
                    endDate.setMonth(endDate.getMonth() + 3);
                    endDate.setDate(endDate.getDate() - 1);
                    newFormData.ngayktkl = endDate.toISOString().split('T')[0];
                  } else if (formData.hinhthuckl === 'Kéo dài thời gian nâng lương') {
                    endDate.setMonth(endDate.getMonth() + 6);
                    endDate.setDate(endDate.getDate() - 1);
                    newFormData.ngayktkl = endDate.toISOString().split('T')[0];
                  } else if (formData.hinhthuckl === 'Cách chức' || formData.hinhthuckl === 'Sa thải') {
                    newFormData.ngayktkl = '';
                  }
                }
                setFormData(newFormData);
                if (fieldErrors.ngaybdkl) setFieldErrors({ ...fieldErrors, ngaybdkl: '' }); 
              }} className={`w-full px-2 py-1 border rounded text-xs focus:outline-none focus:ring-1 ${fieldErrors.ngaybdkl ? 'border-red-500 focus:ring-red-500' : isDark ? 'border-gray-600 bg-gray-700 text-gray-100 focus:ring-gray-500' : 'border-gray-300 focus:ring-gray-400'}`} />
              {fieldErrors.ngaybdkl && <p className="text-red-500 text-xs mt-0.5">{fieldErrors.ngaybdkl}</p>}
            </div>
            <div>
              <label className={`text-xs font-medium block mb-0.5 ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>Ngày KT KL</label>
              <input type="date" value={formData.ngayktkl} disabled className={`w-full px-2 py-1 border rounded text-xs bg-gray-100 cursor-not-allowed ${isDark ? 'border-gray-600 text-gray-500' : 'border-gray-300 text-gray-500'}`} />
            </div>
          </div>

          {/* Ngày thi hành */}
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className={`text-xs font-medium block mb-0.5 ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>Ngày BD thi hành <span className="text-red-500">*</span></label>
              <input type="date" value={formData.ngaybdthihanhkl} disabled className={`w-full px-2 py-1 border rounded text-xs bg-gray-100 cursor-not-allowed ${isDark ? 'border-gray-600 text-gray-500' : 'border-gray-300 text-gray-500'}`} />
            </div>
            <div>
              <label className={`text-xs font-medium block mb-0.5 ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>Ngày KT thi hành</label>
              <input type="date" value={formData.ngayktthihanhkl} disabled className={`w-full px-2 py-1 border rounded text-xs bg-gray-100 cursor-not-allowed ${isDark ? 'border-gray-600 text-gray-500' : 'border-gray-300 text-gray-500'}`} />
            </div>
          </div>

          {/* Tạm hoãn */}
          <div className="grid grid-cols-3 gap-2">
            <div>
              <label className={`text-xs font-medium block mb-0.5 ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>Ngày BD tạm hoãn</label>
              <input type="date" value={formData.ngaybdtamhoan} onChange={(e) => setFormData({ ...formData, ngaybdtamhoan: e.target.value })} disabled={!formData.iS_TAMHOAN} className={`w-full px-2 py-1 border rounded text-xs focus:outline-none focus:ring-1 ${!formData.iS_TAMHOAN ? 'bg-gray-100 cursor-not-allowed border-gray-300 text-gray-500' : isDark ? 'border-gray-600 bg-gray-700 text-gray-100 focus:ring-gray-500' : 'border-gray-300 focus:ring-gray-400'}`} />
            </div>
            <div>
              <label className={`text-xs font-medium block mb-0.5 ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>Ngày KT tạm hoãn</label>
              <input type="date" value={formData.ngaykttamhoan} onChange={(e) => setFormData({ ...formData, ngaykttamhoan: e.target.value })} disabled={!formData.iS_TAMHOAN} className={`w-full px-2 py-1 border rounded text-xs focus:outline-none focus:ring-1 ${!formData.iS_TAMHOAN ? 'bg-gray-100 cursor-not-allowed border-gray-300 text-gray-500' : isDark ? 'border-gray-600 bg-gray-700 text-gray-100 focus:ring-gray-500' : 'border-gray-300 focus:ring-gray-400'}`} />
            </div>
            <div className="flex items-center pt-6">
              <input
                type="checkbox"
                id="isTamHoan"
                checked={formData.iS_TAMHOAN}
                onChange={(e) => {
                  const checked = e.target.checked;
                  const today = new Date().toISOString().split('T')[0];
                  setFormData({ 
                    ...formData, 
                    iS_TAMHOAN: checked,
                    ngaybdtamhoan: checked ? today : '',
                    ngaykttamhoan: checked ? today : ''
                  });
                }}
                className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
              />
              <label htmlFor="isTamHoan" className={`ml-2 text-xs font-medium ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
                Tạm hoãn
              </label>
            </div>
          </div>

          {/* Nội dung */}
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className={`text-xs font-medium block mb-0.5 ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>Lý do</label>
              <textarea placeholder="Lý do" value={formData.lydo} onChange={(e) => setFormData({ ...formData, lydo: e.target.value })} rows={1} className={`w-full px-2 py-1 border rounded text-xs focus:outline-none focus:ring-1 ${isDark ? 'border-gray-600 bg-gray-700 text-gray-100 focus:ring-gray-500' : 'border-gray-300 focus:ring-gray-400'}`} />
            </div>
            <div>
              <label className={`text-xs font-medium block mb-0.5 ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>Lý do (TW)</label>
              <textarea placeholder="Lý do tiếng Hoa" value={formData.lydotw} onChange={(e) => setFormData({ ...formData, lydotw: e.target.value })} rows={1} className={`w-full px-2 py-1 border rounded text-xs focus:outline-none focus:ring-1 ${isDark ? 'border-gray-600 bg-gray-700 text-gray-100 focus:ring-gray-500' : 'border-gray-300 focus:ring-gray-400'}`} />
            </div>
            <div>
              <label className={`text-xs font-medium block mb-0.5 ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>Vi phạm NQLD</label>
              <textarea placeholder="Vi phạm nội quy lao động" value={formData.viphamnqld} onChange={(e) => setFormData({ ...formData, viphamnqld: e.target.value })} rows={1} className={`w-full px-2 py-1 border rounded text-xs focus:outline-none focus:ring-1 ${isDark ? 'border-gray-600 bg-gray-700 text-gray-100 focus:ring-gray-500' : 'border-gray-300 focus:ring-gray-400'}`} />
            </div>
            <div>
              <label className={`text-xs font-medium block mb-0.5 ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>Vi phạm NQLD (TW)</label>
              <textarea placeholder="Vi phạm nội quy lao động tiếng Hoa" value={formData.viphamnqldtw} onChange={(e) => setFormData({ ...formData, viphamnqldtw: e.target.value })} rows={1} className={`w-full px-2 py-1 border rounded text-xs focus:outline-none focus:ring-1 ${isDark ? 'border-gray-600 bg-gray-700 text-gray-100 focus:ring-gray-500' : 'border-gray-300 focus:ring-gray-400'}`} />
            </div>
          </div>
        </div>
        <DialogFooter className="gap-2 pt-1">
          <Button variant="outline" size="sm" onClick={(e) => { e.stopPropagation(); onOpenChange(false); }} className="!h-7 !text-xs">Hủy</Button>
          <Button size="sm" onClick={handleSubmit} disabled={updateMutation.isPending} className="!bg-blue-600 hover:!bg-blue-700 !text-white !h-7 !text-xs">{updateMutation.isPending ? 'Đang cập nhật...' : 'Cập nhật'}</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
