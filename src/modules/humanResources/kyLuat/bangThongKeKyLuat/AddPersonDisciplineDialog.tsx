import React, { useState, useRef, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from '@/components/ui/dialog'
import { useToast } from '@/components/ui/use-toast'
import { useCreatePersonDiscipline, useTypeDisciplines, useReasonDisciplines } from './hooks'
import { useAuthStore } from '@/modules/auth/authStore'
import { personDisciplineAPI } from './api'

interface AddPersonDisciplineDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onSuccess: () => void
  isDark?: boolean
}

export default function AddPersonDisciplineDialog({ open, onOpenChange, onSuccess, isDark = false }: AddPersonDisciplineDialogProps) {
  const { toast } = useToast()
  const createMutation = useCreatePersonDiscipline()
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
  const [isLoadingPersonInfo, setIsLoadingPersonInfo] = useState(false)
  const [hasValidationError, setHasValidationError] = useState(false)
  const sotheInputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (open) {
      const today = new Date().toISOString().split('T')[0];
      const defaultReason = reasonDisciplines.length > 0 ? reasonDisciplines[0].reason_Name : '';
      const defaultReasonID = reasonDisciplines.length > 0 ? reasonDisciplines[0].reason_ID : '';
      const defaultType = typeDisciplines.find((t: any) => t.discipline_Name === 'Khiển trách bằng văn bản')?.discipline_Name || '';
      const defaultTypeID = typeDisciplines.find((t: any) => t.discipline_Name === 'Khiển trách bằng văn bản')?.discipline_ID || '';
      
      // Tính ngày kết thúc dựa vào hình thức KL
      const startDate = new Date(today);
      const endDate = new Date(startDate);
      let endDateStr = '';
      
      if (defaultType === 'Khiển trách bằng văn bản') {
        endDate.setMonth(endDate.getMonth() + 3);
        endDate.setDate(endDate.getDate() - 1);
        endDateStr = endDate.toISOString().split('T')[0];
      } else if (defaultType === 'Kéo dài thời gian nâng lương') {
        endDate.setMonth(endDate.getMonth() + 6);
        endDate.setDate(endDate.getDate() - 1);
        endDateStr = endDate.toISOString().split('T')[0];
      }
      
      setFormData({
        sothe: '',
        hoten: '',
        donvi: '',
        soqd: '',
        ngaybdkl: today,
        ngayktkl: endDateStr,
        ngaybdthihanhkl: today,
        ngayktthihanhkl: endDateStr,
        hinhthuckl: defaultType,
        hinhthucklID: defaultTypeID,
        nguyennhankl: defaultReason,
        nguyennhanklID: defaultReasonID,
        lydo: '',
        lydotw: '',
        viphamnqld: '',
        viphamnqldtw: '',
        iS_TAMHOAN: false,
        ngaybdtamhoan: '',
        ngaykttamhoan: '',
      })
      setFieldErrors({})
      setHasValidationError(false)
      createMutation.reset()
      setTimeout(() => sotheInputRef.current?.focus(), 0)
    }
  }, [open, reasonDisciplines, typeDisciplines])

  const validateForm = () => {
    const errors: Record<string, string> = {}
    if (!formData.sothe.trim()) errors.sothe = 'Số thẻ không được bỏ trống'
    if (!formData.hoten.trim()) errors.hoten = 'Họ tên không được bỏ trống'
    if (!formData.donvi.trim()) errors.donvi = 'Đơn vị không được bỏ trống'
    if (!formData.soqd.trim()) errors.soqd = 'Số QĐ không được bỏ trống'
    if (!formData.ngaybdkl) errors.ngaybdkl = 'Ngày BD KL không được bỏ trống'
    if (!formData.ngaybdthihanhkl) errors.ngaybdthihanhkl = 'Ngày BD thi hành KL không được bỏ trống'
    if (!formData.hinhthuckl) errors.hinhthuckl = 'Hình thức KL không được bỏ trống'
    setFieldErrors(errors)
    return Object.keys(errors).length === 0
  }

  const handleFetchPersonInfo = async (sothe: string) => {
    if (!sothe.trim()) return
    
    setIsLoadingPersonInfo(true)
    try {
      const response = await personDisciplineAPI.getPersonInfo(sothe)
      if (response.success && response.data) {
        setFormData(prev => ({
          ...prev,
          hoten: response.data.person_Name,
          donvi: response.data.department_Current,
        }))
        setFieldErrors(prev => ({ ...prev, hoten: '', donvi: '' }))
        
        // Kiểm tra validation với ngày BD KL
        if (formData.ngaybdkl) {
          const validationResponse = await personDisciplineAPI.checkValidation({
            personSerialKey: sothe,
            disciplineDate: formData.ngaybdkl,
          })
          
          if (validationResponse.success && validationResponse.data) {
            if (!validationResponse.data.isValid) {
              const violations = validationResponse.data.violations.join('\n')
              toast({
                title: 'Cảnh báo',
                description: violations,
                variant: 'destructive',
              })
              setHasValidationError(true)
            } else {
              setHasValidationError(false)
            }
          }
        }
      }
    } catch (err: any) {
      const errorMsg = err?.response?.data?.messageVi || 'Không tìm thấy thông tin nhân viên'
      toast({
        title: 'Lỗi',
        description: errorMsg,
        variant: 'destructive',
      })
      setFormData(prev => ({ ...prev, hoten: '', donvi: '' }))
    } finally {
      setIsLoadingPersonInfo(false)
    }
  }

  const handleCheckValidation = async (sothe: string, disciplineDate: string) => {
    if (!sothe.trim() || !disciplineDate) return
    
    try {
      const validationResponse = await personDisciplineAPI.checkValidation({
        personSerialKey: sothe,
        disciplineDate: disciplineDate,
      })
      
      if (validationResponse.success && validationResponse.data) {
        if (!validationResponse.data.isValid) {
          const violations = validationResponse.data.violations.join('\n')
          toast({
            title: 'Cảnh báo',
            description: violations,
            variant: 'destructive',
          })
          setHasValidationError(true)
        } else {
          setHasValidationError(false)
        }
      }
    } catch (err: any) {
      // Silent fail for validation check
    }
  }

  const handleSubmit = async () => {
    if (!validateForm()) return
    try {
      await createMutation.mutateAsync({
        person_Serial_Key: formData.sothe,
        discipline_ID: formData.hinhthucklID,
        discipline_Start_Date: new Date(formData.ngaybdkl).toISOString(),
        discipline_End_Date: formData.ngayktkl ? new Date(formData.ngayktkl).toISOString() : null,
        reason_ID: formData.nguyennhanklID,
        discipline_Content: formData.lydo,
        decided_Date: new Date(formData.ngaybdthihanhkl).toISOString(),
        decided_Number: formData.soqd,
        user_ID: user?.user_ID || '',
        disciplinary_Dismissal: '',
        disciplinary_Dismissal_TW: '',
        violation_Regulations: formData.viphamnqld,
        violation_Regulations_TW: formData.viphamnqldtw,
        discipline_Content_TW: formData.lydotw,
        decided_End_Date: formData.ngayktthihanhkl ? new Date(formData.ngayktthihanhkl).toISOString() : null,
        is_Suspension: formData.iS_TAMHOAN,
        suspension_Start_Date: formData.iS_TAMHOAN && formData.ngaybdtamhoan ? new Date(formData.ngaybdtamhoan).toISOString() : null,
        suspension_End_Date: formData.iS_TAMHOAN && formData.ngaykttamhoan ? new Date(formData.ngaykttamhoan).toISOString() : null,
      })
      toast({
        title: 'Thành công',
        description: 'Thêm nhân viên kỷ luật thành công',
        variant: 'success',
      })
      onOpenChange(false)
      onSuccess()
    } catch (err) {
      const errorMsg = (err as any)?.response?.data?.messageVi || 'Thêm nhân viên kỷ luật thất bại'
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
          <DialogTitle style={isDark ? { color: '#ffffff' } : {}} className="text-sm font-bold">Thêm Nhân Viên Kỷ Luật</DialogTitle>
          <DialogDescription className="sr-only">Thêm nhân viên kỷ luật mới</DialogDescription>
        </DialogHeader>

        <div className="space-y-2">
          {/* Thông tin nhân viên */}
          <div className="grid grid-cols-3 gap-2">
          <div>
            <label className={`text-xs font-medium block mb-0.5 ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>Số thẻ <span className="text-red-500">*</span></label>
            <input
              ref={sotheInputRef}
              type="text"
              placeholder="Số thẻ"
              value={formData.sothe}
              onChange={(e) => {
                const newValue = e.target.value
                setFormData({ ...formData, sothe: newValue })
                if (fieldErrors.sothe) setFieldErrors({ ...fieldErrors, sothe: '' })
                
                // Reset về mặc định khi xóa số thẻ
                if (!newValue.trim()) {
                  const today = new Date().toISOString().split('T')[0]
                  const defaultReason = reasonDisciplines.length > 0 ? reasonDisciplines[0].reason_Name : ''
                  const defaultType = typeDisciplines.find((t: any) => t.discipline_Name === 'Khiển trách bằng văn bản')?.discipline_Name || ''
                  
                  const startDate = new Date(today)
                  const endDate = new Date(startDate)
                  let endDateStr = ''
                  
                  if (defaultType === 'Khiển trách bằng văn bản') {
                    endDate.setMonth(endDate.getMonth() + 3)
                    endDate.setDate(endDate.getDate() - 1)
                    endDateStr = endDate.toISOString().split('T')[0]
                  } else if (defaultType === 'Kéo dài thời gian nâng lương') {
                    endDate.setMonth(endDate.getMonth() + 6)
                    endDate.setDate(endDate.getDate() - 1)
                    endDateStr = endDate.toISOString().split('T')[0]
                  }
                  
                  setFormData({
                    sothe: '',
                    hoten: '',
                    donvi: '',
                    soqd: '',
                    ngaybdkl: today,
                    ngayktkl: endDateStr,
                    ngaybdthihanhkl: today,
                    ngayktthihanhkl: endDateStr,
                    hinhthuckl: defaultType,
                    hinhthucklID: typeDisciplines.find((t: any) => t.discipline_Name === defaultType)?.discipline_ID || '',
                    nguyennhankl: defaultReason,
                    nguyennhanklID: reasonDisciplines[0]?.reason_ID || '',
                    lydo: '',
                    lydotw: '',
                    viphamnqld: '',
                    viphamnqldtw: '',
                    iS_TAMHOAN: false,
                    ngaybdtamhoan: '',
                    ngaykttamhoan: '',
                  })
                  setHasValidationError(false)
                }
              }}
              onBlur={(e) => handleFetchPersonInfo(e.target.value)}
              disabled={isLoadingPersonInfo}
              className={`w-full px-2 py-1 border rounded text-xs focus:outline-none focus:ring-1 ${
                fieldErrors.sothe 
                  ? 'border-red-500 focus:ring-red-500' 
                  : isDark ? 'border-gray-600 bg-gray-700 text-gray-100 focus:ring-gray-500' : 'border-gray-300 focus:ring-gray-400'
              }`}
            />
            {fieldErrors.sothe && <p className="text-red-500 text-xs mt-0.5">{fieldErrors.sothe}</p>}
          </div>
          <div>
            <label className={`text-xs font-medium block mb-0.5 ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>Họ tên <span className="text-red-500">*</span></label>
            <input
              type="text"
              placeholder="Họ tên"
              value={formData.hoten}
              disabled
              className={`w-full px-2 py-1 border rounded text-xs focus:outline-none focus:ring-1 bg-gray-100 cursor-not-allowed ${
                isDark ? 'border-gray-600 text-gray-500' : 'border-gray-300 text-gray-500'
              }`}
            />
          </div>
          <div>
            <label className={`text-xs font-medium block mb-0.5 ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>Đơn vị <span className="text-red-500">*</span></label>
            <input
              type="text"
              placeholder="Đơn vị"
              value={formData.donvi}
              disabled
              className={`w-full px-2 py-1 border rounded text-xs focus:outline-none focus:ring-1 bg-gray-100 cursor-not-allowed ${
                isDark ? 'border-gray-600 text-gray-500' : 'border-gray-300 text-gray-500'
              }`}
            />
          </div>
          </div>
          
          {/* Thông tin kỷ luật */}
          <div className="grid grid-cols-3 gap-2">
          <div>
            <label className={`text-xs font-medium block mb-0.5 ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>Hình thức KL <span className="text-red-500">*</span></label>
            <select
              value={formData.hinhthuckl}
              onChange={(e) => {
                const selectedType = typeDisciplines.find((t: any) => t.discipline_Name === e.target.value);
                const newType = e.target.value;
                const newTypeID = selectedType?.discipline_ID || '';
                setFormData((prev) => {
                  const updates: any = { hinhthuckl: newType, hinhthucklID: newTypeID };
                  
                  // Tự động tính ngày KT dựa vào hình thức KL
                  if (prev.ngaybdkl) {
                    const start = new Date(prev.ngaybdkl);
                    const end = new Date(start);
                    
                    if (newType === 'Khiển trách bằng văn bản') {
                      end.setMonth(end.getMonth() + 3);
                      end.setDate(end.getDate() - 1);
                      const endDateStr = end.toISOString().split('T')[0];
                      updates.ngayktkl = endDateStr;
                      updates.ngayktthihanhkl = endDateStr;
                    } else if (newType === 'Kéo dài thời gian nâng lương') {
                      end.setMonth(end.getMonth() + 6);
                      end.setDate(end.getDate() - 1);
                      const endDateStr = end.toISOString().split('T')[0];
                      updates.ngayktkl = endDateStr;
                      updates.ngayktthihanhkl = endDateStr;
                    } else if (newType === 'Cách chức' || newType === 'Sa thải') {
                      updates.ngayktkl = '';
                      updates.ngayktthihanhkl = '';
                    }
                  }
                  
                  return { ...prev, ...updates };
                });
                if (fieldErrors.hinhthuckl) setFieldErrors({ ...fieldErrors, hinhthuckl: '' });
              }}
              className={`w-full px-2 py-1 border rounded text-xs focus:outline-none focus:ring-1 ${
                fieldErrors.hinhthuckl 
                  ? 'border-red-500 focus:ring-red-500' 
                  : isDark ? 'border-gray-600 bg-gray-700 text-gray-100 focus:ring-gray-500' : 'border-gray-300 focus:ring-gray-400'
              }`}
            >
              <option value="">Chọn hình thức KL</option>
              {typeDisciplines.map((type: any) => (
                <option key={type.discipline_ID} value={type.discipline_Name}>{type.discipline_Name}</option>
              ))}
            </select>
            {fieldErrors.hinhthuckl && <p className="text-red-500 text-xs mt-0.5">{fieldErrors.hinhthuckl}</p>}
          </div>
          <div>
            <label className={`text-xs font-medium block mb-0.5 ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>Số QĐ <span className="text-red-500">*</span></label>
            <input
              type="text"
              placeholder="Số QĐ"
              value={formData.soqd}
              onChange={(e) => {
                setFormData({ ...formData, soqd: e.target.value })
                if (fieldErrors.soqd) setFieldErrors({ ...fieldErrors, soqd: '' })
              }}
              className={`w-full px-2 py-1 border rounded text-xs focus:outline-none focus:ring-1 ${
                fieldErrors.soqd 
                  ? 'border-red-500 focus:ring-red-500' 
                  : isDark ? 'border-gray-600 bg-gray-700 text-gray-100 focus:ring-gray-500' : 'border-gray-300 focus:ring-gray-400'
              }`}
            />
            {fieldErrors.soqd && <p className="text-red-500 text-xs mt-0.5">{fieldErrors.soqd}</p>}
          </div>
          <div>
            <label className={`text-xs font-medium block mb-0.5 ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>Nguyên nhân KL</label>
            <select
              value={formData.nguyennhankl}
              onChange={(e) => {
                const selectedReason = reasonDisciplines.find((r: any) => r.reason_Name === e.target.value);
                setFormData({ 
                  ...formData, 
                  nguyennhankl: e.target.value,
                  nguyennhanklID: selectedReason?.reason_ID || ''
                })
              }}
              className={`w-full px-2 py-1 border rounded text-xs focus:outline-none focus:ring-1 ${
                isDark ? 'border-gray-600 bg-gray-700 text-gray-100 focus:ring-gray-500' : 'border-gray-300 focus:ring-gray-400'
              }`}
            >
              <option value="">Chọn nguyên nhân KL</option>
              {reasonDisciplines.map((reason: any) => (
                <option key={reason.reason_ID} value={reason.reason_Name}>{reason.reason_Name}</option>
              ))}
            </select>
          </div>
          </div>
          
          {/* Ngày kỷ luật */}
          <div className="grid grid-cols-2 gap-2">
              <div>
                <label className={`text-xs font-medium block mb-0.5 ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>Ngày BD KL <span className="text-red-500">*</span></label>
            <input
              type="date"
              value={formData.ngaybdkl}
              onChange={(e) => {
                const newStartDate = e.target.value;
                setFormData((prev) => {
                  const updates: any = { ngaybdkl: newStartDate };
                  
                  // Tự động tính ngày KT dựa vào hình thức KL
                  if (newStartDate) {
                    const start = new Date(newStartDate);
                    const end = new Date(start);
                    
                    if (prev.hinhthuckl === 'Khiển trách bằng văn bản') {
                      end.setMonth(end.getMonth() + 3);
                      end.setDate(end.getDate() - 1);
                      const endDateStr = end.toISOString().split('T')[0];
                      updates.ngayktkl = endDateStr;
                      updates.ngayktthihanhkl = endDateStr;
                    } else if (prev.hinhthuckl === 'Kéo dài thời gian nâng lương') {
                      end.setMonth(end.getMonth() + 6);
                      end.setDate(end.getDate() - 1);
                      const endDateStr = end.toISOString().split('T')[0];
                      updates.ngayktkl = endDateStr;
                      updates.ngayktthihanhkl = endDateStr;
                    } else if (prev.hinhthuckl === 'Cách chức' || prev.hinhthuckl === 'Sa thải') {
                      updates.ngayktkl = '';
                      updates.ngayktthihanhkl = '';
                    }
                  }
                  
                  return { ...prev, ...updates };
                });
                if (fieldErrors.ngaybdkl) setFieldErrors({ ...fieldErrors, ngaybdkl: '' });
                // Kiểm tra validation khi thay đổi ngày
                if (formData.sothe && formData.hoten) {
                  handleCheckValidation(formData.sothe, newStartDate);
                }
              }}
              className={`w-full px-2 py-1 border rounded text-xs focus:outline-none focus:ring-1 ${
                fieldErrors.ngaybdkl 
                  ? 'border-red-500 focus:ring-red-500' 
                  : isDark ? 'border-gray-600 bg-gray-700 text-gray-100 focus:ring-gray-500' : 'border-gray-300 focus:ring-gray-400'
              }`}
            />
            {fieldErrors.ngaybdkl && <p className="text-red-500 text-xs mt-0.5">{fieldErrors.ngaybdkl}</p>}
              </div>
              <div>
                <label className={`text-xs font-medium block mb-0.5 ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>Ngày KT KL</label>
            <input
              type="date"
              value={formData.ngayktkl}
              disabled
              className={`w-full px-2 py-1 border rounded text-xs focus:outline-none focus:ring-1 bg-gray-100 cursor-not-allowed ${
                isDark ? 'border-gray-600 text-gray-500' : 'border-gray-300 text-gray-500'
              }`}
            />
              </div>
          </div>
          
          {/* Ngày thi hành */}
          <div className="grid grid-cols-2 gap-2">
              <div>
                <label className={`text-xs font-medium block mb-0.5 ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>Ngày BD thi hành <span className="text-red-500">*</span></label>
            <input
              type="date"
              value={formData.ngaybdthihanhkl}
              onChange={(e) => {
                setFormData({ ...formData, ngaybdthihanhkl: e.target.value })
                if (fieldErrors.ngaybdthihanhkl) setFieldErrors({ ...fieldErrors, ngaybdthihanhkl: '' })
              }}
              className={`w-full px-2 py-1 border rounded text-xs focus:outline-none focus:ring-1 ${
                fieldErrors.ngaybdthihanhkl 
                  ? 'border-red-500 focus:ring-red-500' 
                  : isDark ? 'border-gray-600 bg-gray-700 text-gray-100 focus:ring-gray-500' : 'border-gray-300 focus:ring-gray-400'
              }`}
            />
            {fieldErrors.ngaybdthihanhkl && <p className="text-red-500 text-xs mt-0.5">{fieldErrors.ngaybdthihanhkl}</p>}
              </div>
              <div>
                <label className={`text-xs font-medium block mb-0.5 ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>Ngày KT thi hành</label>
            <input
              type="date"
              value={formData.ngayktthihanhkl}
              disabled
              className={`w-full px-2 py-1 border rounded text-xs focus:outline-none focus:ring-1 bg-gray-100 cursor-not-allowed ${
                isDark ? 'border-gray-600 text-gray-500' : 'border-gray-300 text-gray-500'
              }`}
            />
              </div>
          </div>
          
          {/* Tạm hoãn */}
          <div className="grid grid-cols-3 gap-2">
              <div>
                <label className={`text-xs font-medium block mb-0.5 ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>Ngày BD tạm hoãn</label>
            <input
              type="date"
              value={formData.ngaybdtamhoan}
              onChange={(e) => setFormData({ ...formData, ngaybdtamhoan: e.target.value })}
              disabled={!formData.iS_TAMHOAN}
              className={`w-full px-2 py-1 border rounded text-xs focus:outline-none focus:ring-1 ${
                !formData.iS_TAMHOAN
                  ? 'bg-gray-100 cursor-not-allowed border-gray-300 text-gray-500'
                  : isDark ? 'border-gray-600 bg-gray-700 text-gray-100 focus:ring-gray-500' : 'border-gray-300 focus:ring-gray-400'
              }`}
            />
              </div>
              <div>
                <label className={`text-xs font-medium block mb-0.5 ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>Ngày KT tạm hoãn</label>
            <input
              type="date"
              value={formData.ngaykttamhoan}
              onChange={(e) => setFormData({ ...formData, ngaykttamhoan: e.target.value })}
              disabled={!formData.iS_TAMHOAN}
              className={`w-full px-2 py-1 border rounded text-xs focus:outline-none focus:ring-1 ${
                !formData.iS_TAMHOAN
                  ? 'bg-gray-100 cursor-not-allowed border-gray-300 text-gray-500'
                  : isDark ? 'border-gray-600 bg-gray-700 text-gray-100 focus:ring-gray-500' : 'border-gray-300 focus:ring-gray-400'
              }`}
            />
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
            <textarea
              placeholder="Lý do"
              value={formData.lydo}
              onChange={(e) => setFormData({ ...formData, lydo: e.target.value })}
              rows={1}
              className={`w-full px-2 py-1 border rounded text-xs focus:outline-none focus:ring-1 ${
                isDark ? 'border-gray-600 bg-gray-700 text-gray-100 focus:ring-gray-500' : 'border-gray-300 focus:ring-gray-400'
              }`}
            />
            </div>
            <div>
              <label className={`text-xs font-medium block mb-0.5 ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>Lý do (TW)</label>
            <textarea
              placeholder="Lý do tiếng Hoa"
              value={formData.lydotw}
              onChange={(e) => setFormData({ ...formData, lydotw: e.target.value })}
              rows={1}
              className={`w-full px-2 py-1 border rounded text-xs focus:outline-none focus:ring-1 ${
                isDark ? 'border-gray-600 bg-gray-700 text-gray-100 focus:ring-gray-500' : 'border-gray-300 focus:ring-gray-400'
              }`}
            />
            </div>
            <div>
              <label className={`text-xs font-medium block mb-0.5 ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>Vi phạm NQLD</label>
            <textarea
              placeholder="Vi phạm nội quy lao động"
              value={formData.viphamnqld}
              onChange={(e) => setFormData({ ...formData, viphamnqld: e.target.value })}
              rows={1}
              className={`w-full px-2 py-1 border rounded text-xs focus:outline-none focus:ring-1 ${
                isDark ? 'border-gray-600 bg-gray-700 text-gray-100 focus:ring-gray-500' : 'border-gray-300 focus:ring-gray-400'
              }`}
            />
            </div>
            <div>
              <label className={`text-xs font-medium block mb-0.5 ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>Vi phạm NQLD (TW)</label>
            <textarea
              placeholder="Vi phạm nội quy lao động tiếng Hoa"
              value={formData.viphamnqldtw}
              onChange={(e) => setFormData({ ...formData, viphamnqldtw: e.target.value })}
              rows={1}
              className={`w-full px-2 py-1 border rounded text-xs focus:outline-none focus:ring-1 ${
                isDark ? 'border-gray-600 bg-gray-700 text-gray-100 focus:ring-gray-500' : 'border-gray-300 focus:ring-gray-400'
              }`}
            />
            </div>
          </div>
        </div>
        <DialogFooter className="gap-2 pt-1">
          <Button variant="outline" size="sm" onClick={(e) => {
            e.stopPropagation()
            onOpenChange(false)
          }} className="!h-7 !text-xs">
            Hủy
          </Button>
          <Button size="sm" onClick={handleSubmit} disabled={createMutation.isPending || hasValidationError} className="!bg-blue-600 hover:!bg-blue-700 !text-white !h-7 !text-xs">
            {createMutation.isPending ? 'Đang thêm...' : 'Thêm'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
