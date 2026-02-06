import React, { useState, useRef, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogTitle, VisuallyHidden, DialogDescription, DialogHeader } from '@/components/ui/dialog'
import { useToast } from '@/components/ui/use-toast'
import { getPersonInfoApi } from './api'
import { useAddBlacklist } from './hooks'
import type { PersonInfo } from './api'

interface AddBlacklistDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onSuccess: (newItem: any) => void
  isDark?: boolean
}

export default function AddBlacklistDialog({ open, onOpenChange, onSuccess, isDark = false }: AddBlacklistDialogProps) {
  const { toast } = useToast()
  const addMutation = useAddBlacklist()
  const sotheInputRef = useRef<HTMLInputElement>(null)

  const [formData, setFormData] = useState({
    sothe: '',
    hoTen: '',
    cmnd: '',
    cccd: '',
    donVi: '',
    khu: '',
    ngayThoiViec: '',
    ghiChu: ''
  })
  const [personInfo, setPersonInfo] = useState<PersonInfo | null>(null)
  const [isLoadingPersonInfo, setIsLoadingPersonInfo] = useState(false)
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({})

  useEffect(() => {
    if (open) {
      setFormData({
        sothe: '',
        hoTen: '',
        cmnd: '',
        cccd: '',
        donVi: '',
        khu: '',
        ngayThoiViec: '',
        ghiChu: ''
      })
      setPersonInfo(null)
      setFieldErrors({})
      addMutation.reset()

      // Defer autofocus to next frame to avoid blocking INP
      requestAnimationFrame(() => {
        sotheInputRef.current?.focus()
      })
    }
  }, [open]) // Removed addMutation from deps - it's stable and causes infinite loop

  const handleFetchPersonInfo = async (sothe: string) => {
    if (!sothe.trim()) return

    setIsLoadingPersonInfo(true)
    try {
      const response = await getPersonInfoApi(sothe.trim())
      // API trả về array, lấy phần tử đầu tiên
      const dataArray = response.data.data
      if (response.data.success && dataArray && dataArray.length > 0) {
        const person: PersonInfo = dataArray[0]
        setPersonInfo(person)
        setFormData(prev => ({
          ...prev,
          hoTen: person.person_Name || '',
          cmnd: person.id || '',
          cccd: person.cccd || '',
          donVi: person.department_Old_ID || '',
          khu: person.tt || '',
          ngayThoiViec: person.date_Quit_Company || '',
          ghiChu: person.remark || ''
        }))
        setFieldErrors(prev => ({ ...prev, sothe: '' }))
      } else {
        toast({
          title: 'Lỗi',
          description: 'Không tìm thấy nhân viên',
          variant: 'destructive'
        })
        setFormData(prev => ({
          ...prev,
          hoTen: '',
          cmnd: '',
          cccd: '',
          donVi: '',
          khu: '',
          ngayThoiViec: ''
        }))
        setPersonInfo(null)
      }
    } catch (error: any) {
      const errorMsg = error?.response?.data?.messageVi || 'Không tìm thấy nhân viên'
      toast({
        title: 'Lỗi',
        description: errorMsg,
        variant: 'destructive'
      })
      setFormData(prev => ({
        ...prev,
        hoTen: '',
        cmnd: '',
        cccd: '',
        donVi: '',
        khu: '',
        ngayThoiViec: ''
      }))
      setPersonInfo(null)
    } finally {
      setIsLoadingPersonInfo(false)
    }
  }

  const validateForm = () => {
    const errors: Record<string, string> = {}
    if (!formData.sothe.trim()) errors.sothe = 'Số thẻ không được bỏ trống'
    if (!personInfo) errors.sothe = 'Vui lòng tìm kiếm nhân viên trước'
    setFieldErrors(errors)
    return Object.keys(errors).length === 0
  }

  const handleSubmit = async () => {
    if (!validateForm()) return

    try {
      await addMutation.mutateAsync({
        person_Serial_Key: personInfo!.person_Serial_Key,
        remark: formData.ghiChu.trim()
      })
      toast({
        title: 'Thành công',
        description: 'Thêm vào danh sách đen thành công',
        variant: 'success'
      })
      onOpenChange(false)

      // Construct item for optimistic update
      if (personInfo) {
        const newItem = {
          ...personInfo,
          nV_MA: personInfo.person_Serial_Key,
          nV_TEN: personInfo.person_Name,
          dV_MA: personInfo.department_Old_ID,
          remark: formData.ghiChu.trim(),
          cccd: personInfo.cccd,
          image: personInfo.image,

          // Default fields to avoid undefined in grid
          nV_GIOITINH: false,
          age: 0,
          nV_CMND: personInfo.id,
          nV_DTDIDONG: '',
          cV_TEN: '',
          nV_NGAYVAO: '',
          nV_NGAYTV: personInfo.date_Quit_Company,
          reason: '',
        }
        onSuccess(newItem)
      } else {
        onSuccess(null)
      }
    } catch (error: any) {
      toast({
        title: 'Lỗi',
        description: error?.response?.data?.messageVi || 'Thêm thất bại',
        variant: 'destructive'
      })
    }
  }

  return (
    <Dialog open={open}>
      <DialogContent className="max-w-[700px] max-h-[80vh] p-0 flex flex-col gap-0 border-0 shadow-lg rounded-lg overflow-hidden" onEscapeKeyDown={() => onOpenChange(false)}>
        <VisuallyHidden>
          <DialogHeader>
            <DialogTitle>Thêm vào Danh Sách Đen</DialogTitle>
            <DialogDescription>Thêm nhân viên vào danh sách đen</DialogDescription>
          </DialogHeader>
        </VisuallyHidden>

        {/* Header - Blue theme */}
        <div className="flex items-center justify-between px-4 py-2.5 bg-blue-600">
          <span className="text-sm font-medium text-white">Thêm vào Danh Sách Đen</span>
          <button onClick={() => onOpenChange(false)} className="text-white/80 hover:text-white text-lg leading-none">&times;</button>
        </div>

        <div className="flex-1 overflow-y-auto p-3">
          <div className="space-y-2">
            {/* Tìm kiếm nhân viên */}
            <div className={`p-2 border rounded ${isDark ? 'bg-gray-800 border-gray-700' : 'bg-gray-50/50 border-gray-200'}`}>
              <h3 className="text-[11px] font-bold mb-2 text-blue-700 uppercase">Tìm kiếm nhân viên</h3>
              <div className="grid grid-cols-4 gap-2">
                <div className="col-span-3">
                  <label className={`text-xs font-medium block mb-0.5 ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>Số thẻ <span className="text-red-500">*</span></label>
                  <input
                    ref={sotheInputRef}
                    type="text"
                    placeholder="Nhập số thẻ..."
                    value={formData.sothe}
                    onChange={(e) => {
                      const newValue = e.target.value
                      setFormData(prev => ({ ...prev, sothe: newValue }))
                      if (fieldErrors.sothe) setFieldErrors(prev => ({ ...prev, sothe: '' }))

                      // Reset form khi xóa số thẻ
                      if (!newValue.trim()) {
                        setFormData({
                          sothe: '',
                          hoTen: '',
                          cmnd: '',
                          cccd: '',
                          donVi: '',
                          khu: '',
                          ngayThoiViec: '',
                          ghiChu: ''
                        })
                        setPersonInfo(null)
                      }
                    }}
                    onBlur={(e) => handleFetchPersonInfo(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && handleFetchPersonInfo(formData.sothe)}
                    disabled={isLoadingPersonInfo}
                    className={`w-full px-2 py-1 border rounded text-xs focus:outline-none focus:ring-1 focus:ring-blue-300 focus:border-blue-400 ${fieldErrors.sothe
                      ? 'border-red-500 focus:ring-red-500'
                      : isDark ? 'border-gray-600 bg-gray-700 text-gray-100' : 'border-gray-300'
                      }`}
                  />
                  {fieldErrors.sothe && <p className="text-red-500 text-xs mt-0.5">{fieldErrors.sothe}</p>}
                </div>
                <div className="flex items-end">
                  <Button
                    onClick={() => handleFetchPersonInfo(formData.sothe)}
                    disabled={isLoadingPersonInfo || !formData.sothe.trim()}
                    size="sm"
                    className="w-full h-[26px] text-xs !bg-blue-600 hover:!bg-blue-700 !text-white"
                  >
                    {isLoadingPersonInfo ? 'Đang tìm...' : 'Tìm'}
                  </Button>
                </div>
              </div>
            </div>

            {/* Thông tin nhân viên - Hiển thị khi tìm thấy */}
            {personInfo && (
              <>
                <div className={`p-2 border rounded ${isDark ? 'bg-gray-800 border-gray-700' : 'bg-blue-50/50 border-blue-200'}`}>
                  <div className="flex gap-3">
                    <div className="flex-shrink-0">
                      <img
                        src={`http://192.168.60.13/HRIS_PersonPhoto/${personInfo.person_Serial_Key}.jpg`}
                        alt={personInfo.person_Name}
                        width="80"
                        height="80"
                        loading="lazy"
                        className="w-20 h-20 object-cover rounded border-2 border-blue-200"
                        onError={(e) => {
                          const img = e.currentTarget
                          if (img.src.endsWith('.jpg')) {
                            img.src = `http://192.168.60.13/HRIS_PersonPhoto/${personInfo.person_Serial_Key}.png`
                          } else {
                            img.src = 'http://192.168.60.13/HRIS_PersonPhoto/picture_empty.png'
                          }
                        }}
                      />
                    </div>
                    <div className="flex-1">
                      <h3 className="text-sm font-bold text-gray-800 mb-1">{personInfo.person_Name}</h3>
                      <div className="grid grid-cols-2 gap-x-4 gap-y-0.5 text-xs text-gray-600">
                        <div><span className="font-medium">Mã NV:</span> {personInfo.person_Serial_Key}</div>
                        <div><span className="font-medium">CCCD:</span> {personInfo.cccd || '-'}</div>
                        <div><span className="font-medium">Đơn vị:</span> {personInfo.department_Old_ID || '-'}</div>
                        <div className={personInfo.tt === 'KHU A' ? 'text-red-600 font-bold' : ''}><span className="font-medium">Khu:</span> {personInfo.tt || '-'}</div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Thông tin bổ sung */}
                <div className={`p-2 border rounded ${isDark ? 'bg-gray-800 border-gray-700' : 'bg-gray-50/50 border-gray-200'}`}>
                  <h3 className="text-[11px] font-bold mb-2 text-blue-700 uppercase">Thông tin thôi việc</h3>
                  <div className="grid grid-cols-3 gap-2">
                    <div>
                      <label className={`text-xs font-medium block mb-0.5 ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>CMND</label>
                      <input
                        type="text"
                        value={formData.cmnd}
                        disabled
                        className="w-full px-2 py-1 border rounded text-xs bg-gray-100 cursor-not-allowed border-gray-300 text-gray-500"
                      />
                    </div>
                    <div>
                      <label className={`text-xs font-medium block mb-0.5 ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>CCCD</label>
                      <input
                        type="text"
                        value={formData.cccd}
                        disabled
                        className="w-full px-2 py-1 border rounded text-xs bg-gray-100 cursor-not-allowed border-gray-300 text-gray-500"
                      />
                    </div>
                    <div>
                      <label className={`text-xs font-medium block mb-0.5 ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>Ngày thôi việc</label>
                      <input
                        type="text"
                        value={formData.ngayThoiViec}
                        disabled
                        className="w-full px-2 py-1 border rounded text-xs bg-gray-100 cursor-not-allowed border-gray-300 text-gray-500"
                      />
                    </div>
                  </div>
                </div>

                {/* Ghi chú */}
                <div className={`p-2 border rounded ${isDark ? 'bg-gray-800 border-gray-700' : 'bg-gray-50/50 border-gray-200'}`}>
                  <h3 className="text-[11px] font-bold mb-2 text-blue-700 uppercase">Lý do thêm danh sách đen</h3>
                  <div>
                    <label className={`text-xs font-medium block mb-0.5 ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>Ghi chú / Lý do</label>
                    <textarea
                      placeholder="Nhập lý do thêm vào danh sách đen..."
                      value={formData.ghiChu}
                      onChange={(e) => setFormData(prev => ({ ...prev, ghiChu: e.target.value }))}
                      rows={3}
                      className={`w-full px-2 py-1 border rounded text-xs focus:outline-none focus:ring-1 focus:ring-blue-300 focus:border-blue-400 resize-y ${isDark ? 'border-gray-600 bg-gray-700 text-gray-100' : 'border-gray-300'}`}
                    />
                  </div>
                </div>
              </>
            )}
          </div>
        </div>

        {/* Footer - Compact */}
        <div className="flex justify-end gap-2 px-3 py-2.5 bg-gray-50 border-t">
          <Button variant="ghost" size="sm" onClick={() => onOpenChange(false)} className="h-7 px-3 text-xs">
            Hủy
          </Button>
          <Button
            size="sm"
            onClick={handleSubmit}
            disabled={!personInfo || addMutation.isPending}
            className="h-7 px-3 text-xs !bg-blue-600 hover:!bg-blue-700 !text-white"
          >
            {addMutation.isPending ? 'Đang thêm...' : 'Thêm'}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}
