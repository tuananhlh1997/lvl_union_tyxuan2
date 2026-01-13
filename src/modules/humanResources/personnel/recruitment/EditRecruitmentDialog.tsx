import { useState, useEffect } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { useToast } from '@/components/ui/use-toast'
import { updateRecruitmentApi } from './api'
import type { Recruitment, CreateRecruitmentRequest } from './api'
import { useAuthStore } from '@/modules/auth/authStore'

interface EditRecruitmentDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onSuccess?: () => void
  recruitmentData: Recruitment | null
}

export default function EditRecruitmentDialog({ open, onOpenChange, onSuccess, recruitmentData }: EditRecruitmentDialogProps) {
  const { toast } = useToast()
  const queryClient = useQueryClient()
  const { user } = useAuthStore()
  const [formData, setFormData] = useState<Partial<Recruitment>>({})

  useEffect(() => {
    if (open && recruitmentData) {
      setFormData(recruitmentData)
    }
  }, [open, recruitmentData])

  const handleSubmit = async () => {
    try {
      if (!recruitmentData?.id) return

      const payload: CreateRecruitmentRequest = {
        person_Name: (formData.hoTen || '').toUpperCase(),
        birthday: formData.ngaySinh || null,
        interview_Day: formData.ngayPv || null,
        working_Status: formData.gioiTinh === 'Nam',
        job_ID: 'BC317',
        position_ID: 'CN',
        gender: formData.gioiTinh === 'Nam',
        marriage: formData.honNhan === 'Chưa' ? '4' : '5',
        number_Children: formData.soCon || '',
        cccd: formData.cccd || '',
        cmnd: formData.cmnd || '',
        date_Range: formData.ngayCap || null,
        iD_Place: formData.noiCap || '',
        home_Address: formData.queQuan || '',
        provinces_ID_QQ: formData.tinhQQ || '',
        district_ID_QQ: formData.huyenQQ || '',
        ward_ID_QQ: formData.xaQQ || '',
        address_Live: formData.diaChi || '',
        number_House: formData.soNha || '',
        provinces_ID_TT: formData.tinhTT || '',
        district_ID_TT: formData.huyenTT || '',
        ward_ID_TT: formData.xaTT || '',
        education: formData.hocVan || '',
        specialize: formData.chuyenMon || '',
        language: formData.ngoaiNgu || '',
        computer_Skill: formData.tinHoc || '',
        religion: formData.tonGiao || '',
        nation: formData.danToc || '',
        nationality: formData.quocTich || '',
        type_Phone: formData.loaiDt || '',
        phone: formData.sdt || '',
        mobile_Phone: formData.dtdd || '',
        recruitment_Channel: formData.kenhTuyenDung || '',
        presenter: formData.hoTenNguoiGioiThieu || '',
        presenter_ID: formData.soTheNguoiGioiThieu || '',
        presenter_Department: formData.donViNguoiGioiThieu || '',
        wish: formData.nguyenVong || '',
        is_First_Time: false,
        is_Skill_Test: false,
        another_Interview: formData.ghiChu || '',
        is_Job_Application: false,
        additional_Content: '',
        interview_Result: formData.ketQuaPhongVan || 'Đạt',
        interview_Appointment_Date: formData.ngayHenPhongVan || null,
        official_Working: formData.ngayDiLamChinhThuc || null,
        remark: formData.phongVanKhac || '',
        create_User: user?.user_ID || '',
        provinces_ID_QQ_NEW: '',
        ward_ID_QQ_NEW: '',
        provinces_ID_TT_NEW: '',
        ward_ID_TT_NEW: ''
      }

      const response = await updateRecruitmentApi(recruitmentData.id, payload)

      if (response.data.success) {
        await queryClient.invalidateQueries({ queryKey: ['recruitments'] })
        toast({ title: 'Thành công', description: 'Cập nhật hồ sơ tuyển dụng thành công', variant: 'success' })
        onOpenChange(false)
        onSuccess?.()
      } else {
        toast({ title: 'Lỗi', description: response.data.messageVi || 'Có lỗi xảy ra', variant: 'destructive' })
      }
    } catch (error) {
      toast({ title: 'Lỗi', description: 'Có lỗi xảy ra khi cập nhật hồ sơ', variant: 'destructive' })
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-[65vw] h-[89vh] p-3 flex flex-col">
        <DialogHeader className="pb-1 border-b border-gray-200">
          <DialogTitle className="text-base font-bold">Sửa hồ sơ tuyển dụng</DialogTitle>
        </DialogHeader>

        <div className="flex-1 overflow-y-auto pl-2 pr-2">
          <div className="space-y-4">
            <div>
              <label className="text-sm font-semibold">Họ và tên</label>
              <input
                type="text"
                value={formData.hoTen || ''}
                onChange={(e) => setFormData({ ...formData, hoTen: e.target.value })}
                className="w-full px-2 py-1 border border-gray-300 rounded"
              />
            </div>
            <div>
              <label className="text-sm font-semibold">Ngày sinh</label>
              <input
                type="date"
                value={formData.ngaySinh || ''}
                onChange={(e) => setFormData({ ...formData, ngaySinh: e.target.value })}
                className="w-full px-2 py-1 border border-gray-300 rounded"
              />
            </div>
            <div>
              <label className="text-sm font-semibold">Ghi chú</label>
              <textarea
                value={formData.phongVanKhac || ''}
                onChange={(e) => setFormData({ ...formData, phongVanKhac: e.target.value })}
                className="w-full px-2 py-1 border border-gray-300 rounded min-h-[100px]"
              />
            </div>
          </div>
        </div>

        <DialogFooter className="pt-1">
          <Button variant="outline" size="sm" onClick={() => onOpenChange(false)}>Hủy</Button>
          <Button size="sm" onClick={handleSubmit} className="!bg-blue-600 hover:!bg-blue-700">Lưu</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
