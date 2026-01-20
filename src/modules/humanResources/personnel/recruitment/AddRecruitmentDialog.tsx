import { useState, useEffect, useRef } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Combobox } from '@/components/ui/combobox'
import { useToast } from '@/components/ui/use-toast'
import { useProvinces } from '@/modules/category/province/hooks'
import { useProvincesNew } from '@/modules/category/province/hooksNew'
import type { ProvinceNew } from '@/modules/category/province/api'
import { useDistricts } from '@/modules/category/district/hooks'
import { useWards } from '@/modules/category/ward/hooks'
import { useWardsNew } from '@/modules/category/ward/hooksNew'
import type { WardNew } from '@/modules/category/ward/api'
import { useEducations } from '@/modules/category/education/hooks'
import { useQualifications } from '@/modules/category/qualification/hooks'
import { useForeignLanguages } from '@/modules/category/foreignLanguage/hooks'
import { useStates } from '@/modules/category/state/hooks'
import { useComputerSkills } from '@/modules/category/computerSkill/hooks'
import { useNations } from '@/modules/category/nation/hooks'
import { useReligions } from '@/modules/category/religion/hooks'
import { checkPersonWorkingApi, getAddressMappingApi, getWorkHistoryApi, getPersonByIdApi, createRecruitmentApi, updateRecruitmentApi, checkBlacklistApi } from './api'
import type { Recruitment, WorkHistoryResponse, CreateRecruitmentRequest } from './api'
import { useAuthStore } from '@/modules/auth/authStore'
import { axiosInstance } from '@/shared/axios'
import WorkingPersonAlertDialog from './WorkingPersonAlertDialog'

interface InputFieldProps {
  label: string
  value?: string | number | null
  onChange: (value: string) => void
  type?: string
  span?: number
  disabled?: boolean
  required?: boolean
}

const InputField = ({ label, value, onChange, type = 'text', span = 1, disabled = false, required = false }: InputFieldProps) => (
  <div className={span > 1 ? `col-span-${span}` : ''}>
    <label className="text-[10px] font-semibold text-black block mb-0.5">
      {label}:{required && <span className="text-red-600 ml-0.5">*</span>}
    </label>
    <input
      type={type}
      value={value || ''}
      onChange={(e) => onChange(e.target.value)}
      disabled={disabled}
      className="w-full px-2 py-0.5 border border-gray-300 rounded text-[11px] leading-tight h-[27px] disabled:bg-gray-100 disabled:text-gray-500 disabled:cursor-not-allowed"
    />
  </div>
)

interface InputFieldWithKeyDownProps extends InputFieldProps {
  onKeyDown?: (e: React.KeyboardEvent<HTMLInputElement>) => void
}

const InputFieldWithKeyDown = ({ label, value, onChange, type = 'text', span = 1, disabled = false, required = false, onKeyDown }: InputFieldWithKeyDownProps) => (
  <div className={span > 1 ? `col-span-${span}` : ''}>
    <label className="text-[10px] font-semibold text-black block mb-0.5">
      {label}:{required && <span className="text-red-600 ml-0.5">*</span>}
    </label>
    <input
      type={type}
      value={value || ''}
      onChange={(e) => onChange(e.target.value)}
      onKeyDown={onKeyDown}
      disabled={disabled}
      className="w-full px-2 py-0.5 border border-gray-300 rounded text-[11px] leading-tight h-[27px] disabled:bg-gray-100 disabled:text-gray-500 disabled:cursor-not-allowed"
    />
  </div>
)

const otherInfoFields = [
  { key: 'hocVan', label: 'Học vấn' },
  { key: 'chuyenMon', label: 'Chuyên môn' },
  { key: 'ngoaiNgu', label: 'Ngoại ngữ' },
  { key: 'tinHoc', label: 'Tin học' },
  { key: 'tonGiao', label: 'Tôn giáo' },
  { key: 'danToc', label: 'Dân tộc' },
  { key: 'quocTich', label: 'Quốc tịch' },
  { key: 'loaiDt', label: 'Loại ĐT' }
] as const

interface AddRecruitmentDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onSuccess?: () => void
  prefilledData?: Partial<Recruitment> | null
  isEditing?: boolean
  readonly?: boolean
}

export default function AddRecruitmentDialog({ open, onOpenChange, onSuccess, prefilledData, isEditing, readonly }: AddRecruitmentDialogProps) {
  const { toast } = useToast()
  const queryClient = useQueryClient()
  const { user } = useAuthStore()
  const [formData, setFormData] = useState<Partial<Recruitment>>({
    gioiTinh: 'Nam',
    honNhan: 'Chưa',
    ngayPv: new Date().toISOString().split('T')[0],
    ngaySinh: new Date().toISOString().split('T')[0],
    confirm: false,
    daChuyen: false
  })
  const [loaiNhanSu, setLoaiNhanSu] = useState<'nhanvien' | 'congnhan'>('congnhan')
  const [ketQua, setKetQua] = useState<'dat' | 'khongdat' | 'doidiendien' | 'doibosung' | 'henpv' | 'baoluu'>('dat')
  const [kinhNghiem, setKinhNghiem] = useState<'landau' | 'dalamtyxuan'>('landau')
  const [thiTayNghe, setThiTayNghe] = useState(false)
  const [nhanVienTruoc, setNhanVienTruoc] = useState<WorkHistoryResponse[]>([])
  const [loaiPhieu, setLoaiPhieu] = useState<'tuyendung' | 'dattuyen' | 'hen'>('tuyendung')
  const [kenhTuyenDung, setKenhTuyenDung] = useState('')
  const [newFormatData, setNewFormatData] = useState({
    tinhTT_New: '',
    xaTT_New: '',
    tinhQQ_New: '',
    xaQQ_New: '',
    soNhaTT_New: ''
  })
  const [addressData, setAddressData] = useState({
    soNhaTT: '',
    diaChiTT: '',
    diaChiQQ: ''
  })
  const [remark, setRemark] = useState('')
  const [initialData, setInitialData] = useState<any>(null)
  const [workingPersonWarning, setWorkingPersonWarning] = useState<any>(null)
  const [blacklistWarning, setBlacklistWarning] = useState(false)
  const [isGenderValidApi, setIsGenderValidApi] = useState(true)
  const lastAddressMappingCallRef = useRef<{tt?: string, qq?: string}>({})
  const userChangedWardRef = useRef(false) // Track if user manually changed ward

  const formatDateForInput = (dateString: string | null | undefined): string => {
    if (!dateString) return ''
    const date = new Date(dateString)
    if (isNaN(date.getTime())) return ''
    const year = date.getFullYear()
    const month = String(date.getMonth() + 1).padStart(2, '0')
    const day = String(date.getDate()).padStart(2, '0')
    return `${year}-${month}-${day}`
  }

  const normalizeValue = (val: any) => val || ''

  // Check if gender matches CCCD
  const isGenderValid = () => {
    if (!formData.cccd || formData.cccd.length !== 12) return true
    const genderCode = formData.cccd.substring(3, 4)
    const expectedGender = (parseInt(genderCode) % 2 === 0) ? 'Nam' : 'Nữ'
    return formData.gioiTinh === expectedGender && isGenderValidApi
  }

  // Check gender via API
  const checkGenderApi = async (cccd: string, dateBorn: string, gender: string) => {
    if (!cccd || cccd.length !== 12 || !dateBorn) {
      setIsGenderValidApi(true)
      return
    }
    try {
      const genderCode = gender === 'Nam' ? '1' : '0'
      const response = await axiosInstance.post<{ success: boolean; message: string; messageVi: string; data: boolean }>('/Common/check-gender', { dateBorn, cccd, gender: genderCode })
      setIsGenderValidApi(response.data.data === true)
    } catch (error) {
      setIsGenderValidApi(true)
    }
  }

  // Check gender on initial load
  useEffect(() => {
    if (open && formData.cccd && formData.cccd.length === 12 && formData.ngaySinh && formData.gioiTinh) {
      checkGenderApi(formData.cccd, formData.ngaySinh, formData.gioiTinh)
    }
  }, [open, formData.cccd, formData.ngaySinh, formData.gioiTinh])

  const hasChanges = Object.keys(formData).some(key => 
    normalizeValue(formData[key as keyof typeof formData]) !== normalizeValue(initialData?.[key])
  ) || 
    loaiNhanSu !== initialData?.loaiNhanSu ||
    ketQua !== initialData?.ketQua ||
    kinhNghiem !== initialData?.kinhNghiem ||
    thiTayNghe !== initialData?.thiTayNghe ||
    kenhTuyenDung !== initialData?.kenhTuyenDung ||
    JSON.stringify(newFormatData) !== JSON.stringify(initialData?.newFormatData) ||
    remark !== initialData?.remark

  const handleCCCDChange = async (value: string) => {
    setFormData(prev => ({...prev, cccd: value}))
    
    if (!value) {
      setFormData(prev => ({...prev, cccd: '', cmnd: ''}))
      setKinhNghiem('landau')
      setNhanVienTruoc([])
      return
    }
    
    if (value.length < 12) {
      setKinhNghiem('landau')
      setNhanVienTruoc([])
    }
    
    if (value.length === 12) {
      // Extract birth year and gender from CCCD
      const centuryCode = value.substring(0, 1)
      const yearCode = value.substring(1, 3)
      const genderCode = value.substring(3, 4)
      
      let birthYear = parseInt(yearCode)
      if (centuryCode === '0') birthYear += 1900
      else if (centuryCode === '1') birthYear += 2000
      else if (centuryCode === '2') birthYear += 1900
      else if (centuryCode === '3') birthYear += 2000
      
      const currentYear = new Date().getFullYear()
      const age = currentYear - birthYear
      
      if (age < 18) {
        toast({ title: 'Cảnh báo', description: 'Người này chưa đủ 18 tuổi', variant: 'destructive' })
      }
      
      const gender = (parseInt(genderCode) % 2 === 0) ? 'Nam' : 'Nữ'
      setFormData(prev => ({...prev, gioiTinh: gender}))
      
      try {
        // Check blacklist
        const blacklistResponse = await checkBlacklistApi(value)
        if (blacklistResponse.data.success && blacklistResponse.data.data === true) {
          setBlacklistWarning(true)
          return
        }
        
        // Check if currently working
        const workingResponse = await checkPersonWorkingApi(value)
        if (workingResponse.data.success && workingResponse.data.data && workingResponse.data.data.length > 0) {
          setWorkingPersonWarning(workingResponse.data.data[0])
        }
        
        // Check work history
        const historyResponse = await getWorkHistoryApi(value, formData.cmnd)
        if (historyResponse.data.success) {
          const history = historyResponse.data.data
          if (history.length > 0) {
            setKinhNghiem('dalamtyxuan')
            setNhanVienTruoc(history)
          } else {
            setKinhNghiem('landau')
            setNhanVienTruoc([])
          }
        }
      } catch (error) {
        // Silently ignore errors
      }
    }
  }

  const handleCMNDChange = async (value: string) => {
    setFormData(prev => ({...prev, cmnd: value}))
    
    if (!value) {
      setFormData(prev => ({...prev, cmnd: '', cccd: ''}))
      setKinhNghiem('landau')
      setNhanVienTruoc([])
      return
    }
    
    if (value.length >= 9 && formData.cccd) {
      try {
        // Check work history with both CCCD and CMND
        const historyResponse = await getWorkHistoryApi(formData.cccd, value)
        if (historyResponse.data.success) {
          const history = historyResponse.data.data
          if (history.length > 0) {
            setKinhNghiem('dalamtyxuan')
            setNhanVienTruoc(history)
          } else {
            setKinhNghiem('landau')
            setNhanVienTruoc([])
          }
        }
      } catch (error) {
        // Silently ignore errors
      }
    }
  }

  const cucCanhSatOptions = [
    { value: 'CUC_CANH_SAT_QLHC_TTXH', label: 'CỤC CẢNH SÁT QLHC VỀ TTXH' },
    { value: 'BCA', label: 'BCA Bộ Công An' }
  ]

  const handleReferrerCardChange = (value: string) => {
    setFormData(prev => ({...prev, soTheNguoiGioiThieu: value}))
    if (!value) {
      setFormData(prev => ({...prev, hoTenNguoiGioiThieu: '', donViNguoiGioiThieu: ''}))
    }
  }

  const handleReferrerCardKeyDown = async (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      const value = formData.soTheNguoiGioiThieu
      if (!value || value.length < 5) {
        setFormData(prev => ({...prev, hoTenNguoiGioiThieu: '', donViNguoiGioiThieu: ''}))
        return
      }
      
      try {
        const response = await getPersonByIdApi(value)
        if (response.data.success && response.data.data) {
          const person = response.data.data
          setFormData(prev => ({
            ...prev,
            hoTenNguoiGioiThieu: person.person_Name,
            donViNguoiGioiThieu: person.department_Current
          }))
        }
      } catch (error) {
        setFormData(prev => ({...prev, hoTenNguoiGioiThieu: '', donViNguoiGioiThieu: ''}))
      }
    }
  }

  const { data: provinces = [] } = useProvinces()
  const { data: provincesNew = [] } = useProvincesNew()
  const { data: educations = [] } = useEducations()
  const { data: qualifications = [] } = useQualifications()
  const { data: foreignLanguages = [] } = useForeignLanguages()
  const { data: states = [] } = useStates()
  const { data: computerSkills = [] } = useComputerSkills()
  const { data: nations = [] } = useNations()
  const { data: religions = [] } = useReligions()
  const { data: districtsTT = [] } = useDistricts(formData.tinhTT || '')
  const { data: wardsTT = [] } = useWards(formData.tinhTT || '', formData.huyenTT || '')
  const { data: districtsTT_Moi = [] } = useDistricts(formData.tinhTT_Moi || '')
  const { data: wardsTT_Moi = [] } = useWards(formData.tinhTT_Moi || '', '')
  const { data: districtsQQ = [] } = useDistricts(formData.tinhQQ || '')
  const { data: wardsQQ = [] } = useWards(formData.tinhQQ || '', formData.huyenQQ || '')
  const { data: districtsQQ_Moi = [] } = useDistricts(formData.tinhQQ_Moi || '')
  const { data: wardsQQ_Moi = [] } = useWards(formData.tinhQQ_Moi || '', '')
  const { data: wardsTT_New = [] } = useWardsNew(newFormatData.tinhTT_New || '')
  const { data: wardsQQ_New = [] } = useWardsNew(newFormatData.tinhQQ_New || '')

  const isAfterJuly2025 = formData.ngayCap ? new Date(formData.ngayCap) >= new Date('2025-07-01') : false

  const provinceOptions = provinces.map(p => ({ value: p.province_ID, label: p.province_Name }))
  const provinceNewOptions = (Array.isArray(provincesNew) ? provincesNew : []).map((prov: ProvinceNew) => ({
    value: prov.province_ID_NEW,
    label: prov.province_Name_NEW
  }))
  const districtTTOptions = districtsTT.map(d => ({ value: d.district_ID, label: d.district_Name }))
  const wardTTOptions = wardsTT.map(w => ({ value: w.ward_ID, label: w.ward_Name }))
  const wardTT_MoiOptions = wardsTT_Moi.map(w => ({ value: w.ward_ID, label: w.ward_Name }))
  const wardTT_NewOptions = (Array.isArray(wardsTT_New) ? wardsTT_New : []).map((ward: WardNew) => ({
    value: String(ward.ward_ID_NEW),
    label: ward.ward_Name_NEW
  }))
  const districtQQOptions = districtsQQ.map(d => ({ value: d.district_ID, label: d.district_Name }))
  const wardQQOptions = wardsQQ.map(w => ({ value: w.ward_ID, label: w.ward_Name }))
  const wardQQ_MoiOptions = wardsQQ_Moi.map(w => ({ value: w.ward_ID, label: w.ward_Name }))
  const wardQQ_NewOptions = (Array.isArray(wardsQQ_New) ? wardsQQ_New : []).map((ward: WardNew) => ({
    value: String(ward.ward_ID_NEW),
    label: ward.ward_Name_NEW
  }))

  const educationOptions = (Array.isArray(educations) ? educations : []).map(edu => ({
    value: edu.education_ID,
    label: edu.education_Name
  }))

  const qualificationOptions = (Array.isArray(qualifications) ? qualifications : []).map(qual => ({
    value: qual.qualification_ID,
    label: qual.qualification_Name
  }))

  const foreignLanguageOptions = (Array.isArray(foreignLanguages) ? foreignLanguages : []).map(lang => ({
    value: lang.foreign_Language_ID,
    label: lang.foreign_Language_Name
  }))

  const stateOptions = (Array.isArray(states) ? states : []).map(state => ({
    value: state.state_Serial_Key,
    label: state.state_Name
  }))

  const computerSkillOptions = (Array.isArray(computerSkills) ? computerSkills : []).map(skill => ({
    value: skill.computer_Skill_ID,
    label: skill.computer_Skill_Name
  }))

  const nationOptions = (Array.isArray(nations) ? nations : []).map((nation, index) => ({
    value: nation.nation_Serial_Key || nation.nation_Name,
    label: nation.nation_Name
  }))

  const religionOptions = (Array.isArray(religions) ? religions : []).map((religion, index) => ({
    value: religion.religion_Serial_Key || religion.religion_Name,
    label: religion.religion_Name
  }))

  // Helper function to find matching ID by name with better fuzzy matching
  const findMatchingId = (name: string, options: Array<{value: string, label: string}>): string => {
    if (!name) return ''
    const normalized = name.toLowerCase().trim()
    
    // Remove common prefixes/suffixes for better matching
    const normalize = (str: string) => {
      return str
        .toLowerCase()
        .trim()
        .replace(/^(thành phố|quận|huyện|phường|xã|thị trấn|tp|q|h)\s+/i, '')
        .replace(/\s+(thành phố|quận|huyện|phường|xã|thị trấn|tp|q|h)$/i, '')
    }
    
    const normalizedInput = normalize(normalized)
    
    // Try exact match first (after normalization)
    const exact = options.find(opt => normalize(opt.label) === normalizedInput)
    if (exact) return exact.value
    
    // Try substring match on normalized values (more reliable)
    const substring = options.find(opt => {
      const normOpt = normalize(opt.label)
      return normOpt.includes(normalizedInput) || normalizedInput.includes(normOpt)
    })
    if (substring) return substring.value
    
    // Try if any word in the label matches the input (but more strict)
    const wordMatch = options.find(opt => {
      const optWords = normalize(opt.label).split(/[\s,]+/).filter(w => w.length > 2)
      const inputWords = normalizedInput.split(/[\s,]+/).filter(w => w.length > 2)
      if (optWords.length === 0 || inputWords.length === 0) return false
      return optWords.some(word => inputWords.includes(word)) && 
             inputWords.some(word => optWords.includes(word))
    })
    if (wordMatch) return wordMatch.value
    
    return ''
  }

  // Handle dialog close - reset editing state
  useEffect(() => {
    if (!open) {
      // Reset editing related state when dialog closes
      userChangedWardRef.current = false
      const resetStates = () => {
        // States will be reset by parent component's onOpenChange callback
      }
      resetStates()
    } else {
      // Reset when dialog opens
      userChangedWardRef.current = false
    }
  }, [open])

  // Populate form with prefilled data when dialog opens
  useEffect(() => {
    const loadData = async () => {
      if (open) {
        if (!prefilledData && !isEditing) {
          setFormData({
            gioiTinh: 'Nam',
            honNhan: 'Chưa',
            ngayPv: new Date().toISOString().split('T')[0],
            ngaySinh: new Date().toISOString().split('T')[0],
            confirm: false,
            daChuyen: false,
            noiCap: 'CUC_CANH_SAT_QLHC_TTXH'
          })
          setNewFormatData({
            tinhTT_New: '',
            xaTT_New: '',
            tinhQQ_New: '',
            xaQQ_New: '',
            soNhaTT_New: ''
          })
          setKinhNghiem('landau')
          setNhanVienTruoc([])
          setThiTayNghe(false)
          setLoaiNhanSu('congnhan')
          setKetQua('dat')
          setRemark('')
          setFormData(prev => ({...prev, ghiChu: ''}))
          setInitialData(null)
          return
        }
        
        // Load prefilled data
        if (prefilledData && provinces.length > 0) {
          let updatedData: Partial<Recruitment> = { ...prefilledData }
          
          const tinhTTId = findMatchingId((prefilledData as any).tinhTT || '', provinceOptions)
          const huyenTTId = tinhTTId ? findMatchingId((prefilledData as any).huyenTT || '', districtTTOptions) : ''
          const xaTTId = huyenTTId ? findMatchingId((prefilledData as any).xaTT || '', wardTTOptions) : ''
          const tinhQQId = findMatchingId((prefilledData as any).tinhQQ || '', provinceOptions)
          const huyenQQId = tinhQQId ? findMatchingId((prefilledData as any).huyenQQ || '', districtQQOptions) : ''
          const xaQQId = huyenQQId ? findMatchingId((prefilledData as any).xaQQ || '', wardQQOptions) : ''
          
          const formattedData = {
            ...updatedData,
            hoTen: (prefilledData as any).hoTen || updatedData.hoTen,
            ngaySinh: formatDateForInput((prefilledData as any).ngaySinh as string),
            ngayCap: formatDateForInput((prefilledData as any).ngayCap as string),
            ngayPv: formatDateForInput((prefilledData as any).ngayPv as string) || new Date().toISOString().split('T')[0],
            ngayHenPhongVan: formatDateForInput((prefilledData as any).ngayHenPhongVan as string),
            ngayDiLamChinhThuc: formatDateForInput((prefilledData as any).ngayDiLamChinhThuc as string),
            gioiTinh: (prefilledData as any).gioiTinh || 'Nam',
            honNhan: (prefilledData as any).honNhan || 'Chưa',
            soCon: (prefilledData as any).soCon || updatedData.soCon,
            cccd: (prefilledData as any).cccd || updatedData.cccd,
            cmnd: (prefilledData as any).cmnd || updatedData.cmnd,
            noiCap: (prefilledData as any).noiCap === 'CỤC CẢNH SÁT QLHC VỀ TTXH' ? 'CUC_CANH_SAT_QLHC_TTXH' : (prefilledData as any).noiCap || 'CUC_CANH_SAT_QLHC_TTXH',
            soNha: (prefilledData as any).soNha || updatedData.soNha,
            tinhTT: tinhTTId || updatedData.tinhTT,
            huyenTT: huyenTTId || updatedData.huyenTT,
            xaTT: xaTTId || updatedData.xaTT,
            tinhQQ: tinhQQId || updatedData.tinhQQ,
            huyenQQ: huyenQQId || updatedData.huyenQQ,
            xaQQ: xaQQId || updatedData.xaQQ,
            hocVan: educationOptions.find(e => e.label === (prefilledData as any).hocVan?.trim())?.value || (prefilledData as any).hocVan || updatedData.hocVan,
            chuyenMon: (prefilledData as any).chuyenMon ? qualificationOptions.find(q => q.label === (prefilledData as any).chuyenMon?.trim())?.value || (prefilledData as any).chuyenMon : updatedData.chuyenMon,
            ngoaiNgu: (prefilledData as any).ngoaiNgu ? foreignLanguageOptions.find(l => l.label === (prefilledData as any).ngoaiNgu?.trim())?.value || (prefilledData as any).ngoaiNgu : updatedData.ngoaiNgu,
            tinHoc: (prefilledData as any).tinHoc ? computerSkillOptions.find(s => s.label === (prefilledData as any).tinHoc?.trim())?.value || (prefilledData as any).tinHoc : updatedData.tinHoc,
            tonGiao: religionOptions.find(r => r.label === (prefilledData as any).tonGiao?.trim())?.value || (prefilledData as any).tonGiao || updatedData.tonGiao,
            danToc: nationOptions.find(n => n.label === (prefilledData as any).danToc?.trim())?.value || (prefilledData as any).danToc || updatedData.danToc,
            quocTich: stateOptions.find(s => s.label === (prefilledData as any).quocTich?.trim())?.value || (prefilledData as any).quocTich || updatedData.quocTich,
            loaiDt: (prefilledData as any).loaiDt || updatedData.loaiDt,
            sdt: (prefilledData as any).sdt || updatedData.sdt,
            dtdd: (prefilledData as any).dtdd || updatedData.dtdd,
            hoTenNguoiGioiThieu: (prefilledData as any).hoTenNguoiGioiThieu || updatedData.hoTenNguoiGioiThieu,
            soTheNguoiGioiThieu: (prefilledData as any).soTheNguoiGioiThieu || updatedData.soTheNguoiGioiThieu,
            donViNguoiGioiThieu: (prefilledData as any).donViNguoiGioiThieu || updatedData.donViNguoiGioiThieu,
            nguyenVong: (prefilledData as any).nguyenVong || updatedData.nguyenVong,
            ghiChu: (prefilledData as any).ghiChu || (prefilledData as any).phongVanKhac || updatedData.ghiChu,
            tinhTT_Moi: (prefilledData as any).tinhTT_Moi || '',
            xaTT_Moi: (prefilledData as any).xaTT_Moi || '',
            tinhQQ_Moi: (prefilledData as any).tinhQQ_Moi || '',
            xaQQ_Moi: (prefilledData as any).xaQQ_Moi || ''
          }
          // Prepare all state updates
          const ketQuaMap = {
            'Đạt': 'dat',
            'Không đạt': 'khongdat',
            'Đợi điện thoại': 'doidiendien',
            'Đợi bổ sung': 'doibosung',
            'Hẹn PV': 'henpv',
            'Bảo lưu': 'baoluu'
          } as const
          const ketQuaValue: 'dat' | 'khongdat' | 'doidiendien' | 'doibosung' | 'henpv' | 'baoluu' = ketQuaMap[(prefilledData as any).ketQuaPhongVan as keyof typeof ketQuaMap] || 'dat'
          const loaiNhanSuValue = (prefilledData as any).loaiCongViec === 'Công nhân' || (prefilledData as any).loaiCongViec?.includes('Công nhân') ? 'congnhan' : 'nhanvien'
          const kinhNghiemValue = (prefilledData as any).tayNghe === 'Lần đầu' || (prefilledData as any).tayNghe?.includes('Lần đầu') ? 'landau' : 'dalamtyxuan'
          const isThiTayNghe = (prefilledData as any).tayNghe?.includes('Có thi') || (prefilledData as any).tayNghe?.includes('Thi') || false
          const remarkValue = (prefilledData as any).ghiChu || (prefilledData as any).phongVanKhac || ''
          const newFormatDataValue = {
            tinhTT_New: (prefilledData as any).tinhTT_Moi || '',
            xaTT_New: (prefilledData as any).xaTT_Moi || '',
            tinhQQ_New: (prefilledData as any).tinhQQ_Moi || '',
            xaQQ_New: (prefilledData as any).xaQQ_Moi || '',
            soNhaTT_New: (prefilledData as any).soNhaTT_New || ''
          }
          
          // Set all states
          setFormData(prev => ({
            ...prev,
            ...formattedData
          }))
          
          setInitialData({
            ...formattedData,
            loaiNhanSu: isEditing ? loaiNhanSuValue : 'congnhan',
            ketQua: isEditing ? ketQuaValue : 'dat',
            kinhNghiem: isEditing ? kinhNghiemValue : 'landau',
            thiTayNghe: isEditing ? isThiTayNghe : false,
            kenhTuyenDung: isEditing ? ((prefilledData as any).kenhTuyenDung || '') : '',
            newFormatData: newFormatDataValue,
            remark: isEditing ? remarkValue : ''
          })
          
          if (isEditing) {
            setLoaiNhanSu(loaiNhanSuValue)
            setKetQua(ketQuaValue)
            setKinhNghiem(kinhNghiemValue)
            setThiTayNghe(isThiTayNghe)
            setKenhTuyenDung((prefilledData as any).kenhTuyenDung || '')
            setRemark(remarkValue)
            setNewFormatData(newFormatDataValue)
          }

          // Check work history if CCCD is provided
          if (prefilledData.cccd && prefilledData.cccd.length === 12) {
            const cccd = prefilledData.cccd
            const cmnd = prefilledData.cmnd
            
            try {
              const historyResponse = await getWorkHistoryApi(cccd, cmnd)
              if (historyResponse.data.success) {
                const history = historyResponse.data.data
                if (history.length > 0) {
                  setKinhNghiem('dalamtyxuan')
                  setNhanVienTruoc(history)
                } else {
                  setKinhNghiem('landau')
                  setNhanVienTruoc([])
                }
              }
            } catch (error) {
              // Silently ignore errors
            }
          }
        }
      }
    }
    
    loadData()
  }, [open, prefilledData, provinces, isEditing])

  // Set default values for category fields when data is loaded
  useEffect(() => {
    if (open && educations.length > 0 && religions.length > 0 && nations.length > 0 && states.length > 0 && !isEditing) {
      const defaults: Partial<Recruitment> = {}
      
      // Only set defaults if not already set
      if (!formData.hocVan) {
        const edu1212 = educations.find(e => e.education_Name === '12/12')
        if (edu1212) defaults.hocVan = edu1212.education_ID
      }
      
      if (!formData.tonGiao) {
        const religionKhong = religions.find(r => r.religion_Name === 'Không')
        if (religionKhong) defaults.tonGiao = religionKhong.religion_Serial_Key || religionKhong.religion_Name
      }
      
      if (!formData.danToc) {
        const nationKinh = nations.find(n => n.nation_Name === 'Kinh')
        if (nationKinh) defaults.danToc = nationKinh.nation_Serial_Key || nationKinh.nation_Name
      }
      
      if (!formData.quocTich) {
        const stateVN = states.find(s => s.state_Name === 'Việt Nam')
        if (stateVN) defaults.quocTich = stateVN.state_Serial_Key
      }
      
      if (Object.keys(defaults).length > 0) {
        setFormData(prev => ({ ...prev, ...defaults }))
        setInitialData((prev: any) => ({ ...prev, ...defaults }))
      }
    }
  }, [open, educations, religions, nations, states, formData.hocVan, formData.tonGiao, formData.danToc, formData.quocTich, isEditing])

  // Update district and ward mapping when districts become available
  useEffect(() => {
    if (formData.tinhTT && prefilledData?.huyenTT && districtTTOptions.length > 0 && !prefilledData.huyenTT.match(/^[A-Z0-9_]+$/)) {
      const matchedHuyen = findMatchingId(prefilledData.huyenTT as string, districtTTOptions)
      if (matchedHuyen && matchedHuyen !== formData.huyenTT) {
        setFormData(prev => ({ ...prev, huyenTT: matchedHuyen, huyenQQ: matchedHuyen }))
        setInitialData((prev: any) => ({ ...prev, huyenTT: matchedHuyen, huyenQQ: matchedHuyen }))
      }
    }
  }, [districtTTOptions, formData.tinhTT, prefilledData?.huyenTT])

  // Update ward mapping when wards become available (only on initial load)
  useEffect(() => {
    if (formData.huyenTT && prefilledData?.xaTT && wardTTOptions.length > 0 && !prefilledData.xaTT.match(/^[A-Z0-9_]+$/) && !userChangedWardRef.current) {
      const matchedXa = findMatchingId(prefilledData.xaTT as string, wardTTOptions)
      if (matchedXa && matchedXa !== formData.xaTT) {
        setFormData(prev => ({ ...prev, xaTT: matchedXa, xaQQ: matchedXa }))
        setInitialData((prev: any) => ({ ...prev, xaTT: matchedXa, xaQQ: matchedXa }))
        userChangedWardRef.current = true // Mark ward as set, don't reset it again
      }
    }
  }, [wardTTOptions, formData.huyenTT, prefilledData?.xaTT])



  useEffect(() => {
    if (isAfterJuly2025) {
      setFormData(prev => ({
        ...prev,
        tinhTT: '',
        huyenTT: '',
        xaTT: '',
        tinhQQ: '',
        huyenQQ: '',
        xaQQ: ''
      }))
      setInitialData((prev: any) => ({
        ...prev,
        tinhTT: '',
        huyenTT: '',
        xaTT: '',
        tinhQQ: '',
        huyenQQ: '',
        xaQQ: ''
      }))
    }
  }, [isAfterJuly2025])

  // Auto-map TT address when xaTT changes
  useEffect(() => {
    if (formData.tinhTT && formData.huyenTT && formData.xaTT) {
      handleAddressMapping(formData.tinhTT, formData.huyenTT, formData.xaTT, 'TT')
    }
  }, [formData.tinhTT, formData.huyenTT, formData.xaTT])

  // Auto-map QQ address when xaQQ changes
  useEffect(() => {
    if (formData.tinhQQ && formData.huyenQQ && formData.xaQQ) {
      handleAddressMapping(formData.tinhQQ, formData.huyenQQ, formData.xaQQ, 'QQ')
    }
  }, [formData.tinhQQ, formData.huyenQQ, formData.xaQQ])

  // Auto-map address when old format address is selected
  const handleAddressMapping = async (provinceId: string, districtId: string, wardId: string, type: 'TT' | 'QQ') => {
    if (!provinceId || !districtId || !wardId) return
    
    // Validate that IDs are numeric (not text names)
    if (isNaN(Number(provinceId)) || isNaN(Number(districtId)) || isNaN(Number(wardId))) {
      return
    }
    
    // Skip if we already called this exact API with same params
    const callKey = `${provinceId}|${districtId}|${wardId}`
    if (type === 'TT' && lastAddressMappingCallRef.current.tt === callKey) {
      return
    }
    if (type === 'QQ' && lastAddressMappingCallRef.current.qq === callKey) {
      return
    }
    
    // Record this call
    if (type === 'TT') {
      lastAddressMappingCallRef.current.tt = callKey
    } else {
      lastAddressMappingCallRef.current.qq = callKey
    }
    
    try {
      const response = await getAddressMappingApi(provinceId, districtId, wardId)
      
      if (response.data.success && response.data.data) {
        const { province_ID_NEW, ward_ID_NEW } = response.data.data
        
        if (type === 'TT') {
          setNewFormatData(prev => ({
            ...prev,
            tinhTT_New: province_ID_NEW,
            xaTT_New: ward_ID_NEW
          }))
          setInitialData((prev: any) => ({
            ...prev,
            newFormatData: {
              ...prev?.newFormatData,
              tinhTT_New: province_ID_NEW,
              xaTT_New: ward_ID_NEW
            }
          }))
        } else {
          setNewFormatData(prev => ({
            ...prev,
            tinhQQ_New: province_ID_NEW,
            xaQQ_New: ward_ID_NEW
          }))
          setInitialData((prev: any) => ({
            ...prev,
            newFormatData: {
              ...prev?.newFormatData,
              tinhQQ_New: province_ID_NEW,
              xaQQ_New: ward_ID_NEW
            }
          }))
        }
      }
    } catch (error) {
      // Silently ignore errors
    }
  }

  const handleSubmit = async () => {
    try {
      // Check blacklist before submitting
      if (formData.cccd && !isEditing) {
        const blacklistResponse = await checkBlacklistApi(formData.cccd)
        if (blacklistResponse.data.success && blacklistResponse.data.data === true) {
          setBlacklistWarning(true)
          return
        }
      }

      const getAddressName = (soNha: string, huyenId: string, xaId: string, tinhId: string, type: 'TT' | 'QQ') => {
        const huyenName = type === 'TT' ? districtTTOptions.find(d => d.value === huyenId)?.label : districtQQOptions.find(d => d.value === huyenId)?.label
        const xaName = type === 'TT' ? wardTTOptions.find(w => w.value === xaId)?.label : wardQQOptions.find(w => w.value === xaId)?.label
        const tinhName = provinceOptions.find(p => p.value === tinhId)?.label
        return [soNha, xaName, huyenName, tinhName].filter(Boolean).join(', ')
      }
      
      const formatDateForSubmit = (dateStr: string | null | undefined): string | null => {
        if (!dateStr) return null
        return dateStr
      }

      const payload: CreateRecruitmentRequest = {
        person_Name: (formData.hoTen || '').toUpperCase(),
        birthday: formatDateForSubmit(formData.ngaySinh),
        interview_Day: formatDateForSubmit(formData.ngayPv),
        working_Status: loaiNhanSu === 'congnhan',
        job_ID: loaiNhanSu === 'congnhan' ? 'BC317' : 'BC35',
        position_ID: loaiNhanSu === 'congnhan' ? 'CN' : 'NV',
        gender: formData.gioiTinh === 'Nam',
        marriage: formData.honNhan === 'Chưa' ? '4' : '5',
        number_Children: formData.soCon || '',
        cccd: formData.cccd || '',
        cmnd: formData.cmnd || '',
        date_Range: formatDateForSubmit(formData.ngayCap),
        iD_Place: formData.noiCap === 'CUC_CANH_SAT_QLHC_TTXH' ? 'CUCCANHSAT' : formData.noiCap || '',
        home_Address: getAddressName('', formData.huyenQQ || '', formData.xaQQ || '', formData.tinhQQ || '', 'QQ'),
        provinces_ID_QQ: formData.tinhQQ || '',
        district_ID_QQ: formData.huyenQQ || '',
        ward_ID_QQ: formData.xaQQ || '',
        address_Live: getAddressName(formData.soNha || '', formData.huyenTT || '', formData.xaTT || '', formData.tinhTT || '', 'TT'),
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
        recruitment_Channel: kenhTuyenDung ? [{ value: 'Facebook', label: 'Facebook' }, { value: 'Tiktok', label: 'Tiktok' }, { value: 'ThongBaoCong', label: 'Thông báo công' }, { value: 'NguoiThan', label: 'Người thân' }, { value: 'Khac', label: 'Khác' }].find(o => o.value === kenhTuyenDung)?.label || '' : '',
        presenter: formData.hoTenNguoiGioiThieu || '',
        presenter_ID: formData.soTheNguoiGioiThieu || '',
        presenter_Department: formData.donViNguoiGioiThieu || '',
        wish: formData.nguyenVong || '',
        is_First_Time: kinhNghiem === 'landau',
        is_Skill_Test: thiTayNghe,
        another_Interview: formData.ghiChu || '',
        is_Job_Application: false,
        additional_Content: '',
        interview_Result: ketQua === 'dat' ? 'Đạt' : ketQua === 'khongdat' ? 'Không đạt' : ketQua === 'doidiendien' ? 'Đợi điện thoại' : ketQua === 'doibosung' ? 'Đợi bổ sung' : ketQua === 'henpv' ? 'Hẹn PV' : ketQua === 'baoluu' ? 'Bảo lưu' : 'Đạt',
        interview_Appointment_Date: formatDateForSubmit(formData.ngayHenPhongVan),
        official_Working: formatDateForSubmit(formData.ngayDiLamChinhThuc),
        remark: remark,
        create_User: user?.user_ID || '',
        provinces_ID_QQ_NEW: newFormatData.tinhQQ_New || '',
        ward_ID_QQ_NEW: newFormatData.xaQQ_New || '',
        provinces_ID_TT_NEW: newFormatData.tinhTT_New || '',
        ward_ID_TT_NEW: newFormatData.xaTT_New || ''
      }
      

      
      const response = isEditing && prefilledData?.id
        ? await updateRecruitmentApi(prefilledData.id, payload)
        : await createRecruitmentApi(payload)

      
      if (response.data.success) {
        await queryClient.invalidateQueries({ queryKey: ['recruitments'] })
        toast({ title: 'Thành công', description: isEditing ? 'Cập nhật hồ sơ tuyển dụng thành công' : 'Thêm hồ sơ tuyển dụng thành công', variant: 'success' })
        onOpenChange(false)
        onSuccess?.()
      } else {
        toast({ title: 'Lỗi', description: response.data.messageVi || 'Có lỗi xảy ra', variant: 'destructive' })
      }
    } catch (error) {

      toast({ title: 'Lỗi', description: isEditing ? 'Có lỗi xảy ra khi cập nhật hồ sơ' : 'Có lỗi xảy ra khi thêm hồ sơ', variant: 'destructive' })
    }
  }

  const handlePrint = () => {
    toast({ title: 'In phiếu', description: `In ${loaiPhieu === 'tuyendung' ? 'Phiếu tuyển dụng' : loaiPhieu === 'dattuyen' ? 'Phiếu đạt tuyển' : 'Phiếu hẹn'}`, variant: 'default' })
  }

  return (
    <>
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="max-w-[65vw] h-[89vh] p-3 flex flex-col z-[9999]" onInteractOutside={(e) => e.preventDefault()} aria-describedby={undefined}>
          <DialogHeader className="pb-1 border-b border-gray-200">
            <DialogTitle className="text-base font-bold">
              {isEditing ? 'Sửa' : 'Thêm'} hồ sơ tuyển dụng ({prefilledData ? 'Quét CCCD' : 'Nhập tay'}) - {isAfterJuly2025 ? 'Ngày cấp mới' : 'Ngày cấp cũ'} {isEditing && prefilledData?.id ? `- MÃ HS: ${prefilledData.id}` : ''}
            </DialogTitle>
          </DialogHeader>
        
        <div className="flex-1 overflow-y-auto pl-2 pr-2">
          <div className="grid grid-cols-2 gap-x-4 gap-y-1.5">
            <div className="space-y-1.5">
              <div className="border border-gray-200 rounded p-1 bg-gray-50/30">
                <h3 className="text-[11px] font-bold mb-1 text-blue-700">Thông tin cơ bản</h3>
                <div className="grid grid-cols-4 gap-x-2 gap-y-1">
                  <div className="col-span-2">
                    <label className="text-[10px] font-semibold text-black block mb-0.5">Loại nhân sự:</label>
                    <div className="flex gap-3 h-[27px] items-center">
                      <label className="flex items-center gap-1 cursor-pointer">
                        <input type="radio" checked={loaiNhanSu==='congnhan'} onChange={()=>setLoaiNhanSu('congnhan')} className="w-3 h-3 focus:ring-0 focus:ring-offset-0" />
                        <span className="text-[11px]">Công nhân</span>
                      </label>
                      <label className="flex items-center gap-1 cursor-pointer">
                        <input type="radio" checked={loaiNhanSu==='nhanvien'} onChange={()=>setLoaiNhanSu('nhanvien')} className="w-3 h-3 focus:ring-0 focus:ring-offset-0" />
                        <span className="text-[11px]">Nhân viên</span>
                      </label>
                    </div>
                  </div>
                  <div className="col-span-2">
                    <label className="text-[10px] font-semibold text-black block mb-0.5">Ngày PV:</label>
                    <input
                      type="date"
                      value={formData.ngayPv || ''}
                      onChange={(e) => setFormData({...formData, ngayPv: e.target.value})}
                      className="w-full px-2 py-0.5 border border-gray-300 rounded text-[11px] leading-tight h-[27px]"
                    />
                  </div>
                  <div className="col-span-2"><InputField label="Họ và tên" value={formData.hoTen?.toUpperCase()} onChange={(v) => setFormData({...formData, hoTen: v})} disabled={!!prefilledData || isEditing} required /></div>
                  <InputField label="Ngày sinh" value={formData.ngaySinh} onChange={(v) => { setFormData({...formData, ngaySinh: v}); checkGenderApi(formData.cccd || '', v, formData.gioiTinh || 'Nam') }} type="date" />
                  <InputField label="CCCD" value={formData.cccd} onChange={handleCCCDChange} disabled={!!prefilledData || isEditing} required />
                  <InputField label="CMND" value={formData.cmnd} onChange={handleCMNDChange} disabled={!!prefilledData || isEditing} />
                  <InputField label="Ngày cấp" value={formData.ngayCap} onChange={(v) => setFormData({...formData, ngayCap: v})} type="date" required />
                  <div className="col-span-2">
                    <label className="text-[10px] font-semibold text-black block mb-0.5">Nơi cấp:</label>
                    <Combobox options={cucCanhSatOptions} value={formData.noiCap||'CUC_CANH_SAT_QLHC_TTXH'} onValueChange={(v)=>setFormData({...formData,noiCap:v})} placeholder="Chọn" compact inDialog />
                  </div>
                  <div>
                    <label className="text-[10px] font-semibold text-black block mb-0.5">Giới tính:</label>
                    <Combobox options={[{value:'Nam',label:'Nam'},{value:'Nữ',label:'Nữ'}]} value={formData.gioiTinh||'Nam'} onValueChange={(v)=>setFormData({...formData,gioiTinh:v})} placeholder="Chọn" compact inDialog />
                  </div>
                  <div>
                    <label className="text-[10px] font-semibold text-black block mb-0.5">Hôn nhân:</label>
                    <Combobox options={[{value:'Chưa',label:'Chưa'},{value:'Có',label:'Có'}]} value={formData.honNhan||'Chưa'} onValueChange={(v)=>setFormData({...formData,honNhan:v})} placeholder="Chọn" compact inDialog />
                  </div>
                  <div className="col-span-2"><InputField label="Số con" value={formData.soCon} onChange={(v) => setFormData({...formData, soCon: v})} type="number" /></div>
                </div>
              </div>  

              <div className="border border-gray-200 rounded p-2 bg-gray-50/30">
                <h3 className="text-[11px] font-bold mb-1 text-blue-700">Địa chỉ & Liên hệ</h3>
                <div className="grid grid-cols-6 gap-x-2 gap-y-1">
                  <div className="col-span-6"><InputField label="Số nhà TT" value={formData.soNha} onChange={(v) => setFormData({...formData, soNha: v})} /></div>
                  <div className="col-span-2">
                    <label className="text-[10px] font-semibold text-black block mb-0.5">Tỉnh TT:</label>
                    <div className={isAfterJuly2025 ? 'pointer-events-none opacity-50' : ''}>
                      <Combobox options={provinceOptions} value={formData.tinhTT||''} onValueChange={(v)=>setFormData({...formData,tinhTT:v,huyenTT:'',xaTT:''})} placeholder="Chọn tỉnh" compact inDialog />
                    </div>
                  </div>
                  <div className="col-span-2">
                    <label className="text-[10px] font-semibold text-black block mb-0.5">Huyện TT:</label>
                    <div className={isAfterJuly2025 ? 'pointer-events-none opacity-50' : ''}>
                      <Combobox options={districtTTOptions} value={formData.huyenTT||''} onValueChange={(v)=>setFormData({...formData,huyenTT:v,xaTT:''})} placeholder="Chọn huyện" compact inDialog />
                    </div>
                  </div>
                  <div className="col-span-2">
                    <label className="text-[10px] font-semibold text-black block mb-0.5">Xã TT:</label>
                    <div className={isAfterJuly2025 ? 'pointer-events-none opacity-50' : ''}>
                      <Combobox options={wardTTOptions} value={formData.xaTT||''} onValueChange={(v)=>{userChangedWardRef.current = true; setFormData({...formData,xaTT:v})}} placeholder="Chọn xã" compact inDialog />
                    </div>
                  </div>
                  <div className="col-span-3">
                    <label className="text-[10px] font-semibold text-black block mb-0.5">Tỉnh TT mới:</label>
                    <Combobox options={provinceNewOptions} value={newFormatData.tinhTT_New||''} onValueChange={(v)=>setNewFormatData({...newFormatData,tinhTT_New:v,xaTT_New:''})} placeholder="Chọn tỉnh" compact inDialog />
                  </div>
                  <div className="col-span-3">
                    <label className="text-[10px] font-semibold text-black block mb-0.5">Xã TT mới:</label>
                    <Combobox options={wardTT_NewOptions} value={newFormatData.xaTT_New||''} onValueChange={(v)=>setNewFormatData({...newFormatData,xaTT_New:v})} placeholder="Chọn xã" compact inDialog />
                  </div>
                  <div className="col-span-2">
                    <label className="text-[10px] font-semibold text-black block mb-0.5">Tỉnh QQ:</label>
                    <div className={isAfterJuly2025 ? 'pointer-events-none opacity-50' : ''}>
                      <Combobox options={provinceOptions} value={formData.tinhQQ||''} onValueChange={(v)=>setFormData({...formData,tinhQQ:v,huyenQQ:'',xaQQ:''})} placeholder="Chọn tỉnh" compact inDialog />
                    </div>
                  </div>
                  <div className="col-span-2">
                    <label className="text-[10px] font-semibold text-black block mb-0.5">Huyện QQ:</label>
                    <div className={isAfterJuly2025 ? 'pointer-events-none opacity-50' : ''}>
                      <Combobox options={districtQQOptions} value={formData.huyenQQ||''} onValueChange={(v)=>setFormData({...formData,huyenQQ:v,xaQQ:''})} placeholder="Chọn huyện" compact inDialog />
                    </div>
                  </div>
                  <div className="col-span-2">
                    <label className="text-[10px] font-semibold text-black block mb-0.5">Xã QQ:</label>
                    <div className={isAfterJuly2025 ? 'pointer-events-none opacity-50' : ''}>
                      <Combobox options={wardQQOptions} value={formData.xaQQ||''} onValueChange={(v)=>{userChangedWardRef.current = true; setFormData({...formData,xaQQ:v})}} placeholder="Chọn xã" compact inDialog />
                    </div>
                  </div>
                  <div className="col-span-3">
                    <label className="text-[10px] font-semibold text-black block mb-0.5">Tỉnh QQ mới:</label>
                    <Combobox options={provinceNewOptions} value={newFormatData.tinhQQ_New||''} onValueChange={(v)=>setNewFormatData({...newFormatData,tinhQQ_New:v,xaQQ_New:''})} placeholder="Chọn tỉnh" compact inDialog />
                  </div>
                  <div className="col-span-3">
                    <label className="text-[10px] font-semibold text-black block mb-0.5">Xã QQ mới:</label>
                    <Combobox options={wardQQ_NewOptions} value={newFormatData.xaQQ_New||''} onValueChange={(v)=>setNewFormatData({...newFormatData,xaQQ_New:v})} placeholder="Chọn xã" compact inDialog />
                  </div>
                  <div className="col-span-3"><InputField label="SĐT" value={formData.sdt} onChange={(v) => setFormData({...formData, sdt: v})} /></div>
                  <div className="col-span-3"><InputField label="ĐT di động" value={formData.dtdd} onChange={(v) => setFormData({...formData, dtdd: v})} /></div>
                </div>
              </div>

              <div className="border border-gray-200 rounded p-2 bg-gray-50/30">
                <h3 className="text-[11px] font-bold mb-1 text-blue-700">Thông tin khác</h3>
                <div className="grid grid-cols-4 gap-x-2 gap-y-1">
                  <div>
                    <label className="text-[10px] font-semibold text-black block mb-0.5">Học vấn:</label>
                    <Combobox options={educationOptions} value={formData.hocVan||''} onValueChange={(v)=>setFormData({...formData,hocVan:v})} placeholder="Chọn" compact inDialog />
                  </div>
                  <div>
                    <label className="text-[10px] font-semibold text-black block mb-0.5">Chuyên môn:</label>
                    <Combobox options={qualificationOptions} value={formData.chuyenMon||''} onValueChange={(v)=>setFormData({...formData,chuyenMon:v})} placeholder="Chọn" compact inDialog />
                  </div>
                  <div>
                    <label className="text-[10px] font-semibold text-black block mb-0.5">Ngoại ngữ:</label>
                    <Combobox options={foreignLanguageOptions} value={formData.ngoaiNgu||''} onValueChange={(v)=>setFormData({...formData,ngoaiNgu:v})} placeholder="Chọn" compact inDialog />
                  </div>
                  <div>
                    <label className="text-[10px] font-semibold text-black block mb-0.5">Tin học:</label>
                    <Combobox options={computerSkillOptions} value={formData.tinHoc||''} onValueChange={(v)=>setFormData({...formData,tinHoc:v})} placeholder="Chọn" compact inDialog />
                  </div>
                  <div>
                    <label className="text-[10px] font-semibold text-black block mb-0.5">Tôn giáo:</label>
                    <Combobox options={religionOptions} value={formData.tonGiao||''} onValueChange={(v)=>setFormData({...formData,tonGiao:v})} placeholder="Chọn" compact inDialog />
                  </div>
                  <div>
                    <label className="text-[10px] font-semibold text-black block mb-0.5">Dân tộc:</label>
                    <Combobox options={nationOptions} value={formData.danToc||''} onValueChange={(v)=>setFormData({...formData,danToc:v})} placeholder="Chọn" compact inDialog />
                  </div>
                  <div>
                    <label className="text-[10px] font-semibold text-black block mb-0.5">Quốc tịch:</label>
                    <Combobox options={stateOptions} value={formData.quocTich||''} onValueChange={(v)=>setFormData({...formData,quocTich:v})} placeholder="Chọn" compact inDialog />
                  </div>
                  <div>
                    <label className="text-[10px] font-semibold text-black block mb-0.5">Loại ĐT:</label>
                    <Combobox options={[{value:'IPHONE',label:'IPHONE'},{value:'ANDROID',label:'ANDROID'},{value:'KHÁC',label:'KHÁC'}]} value={formData.loaiDt||''} onValueChange={(v)=>setFormData({...formData,loaiDt:v})} placeholder="Chọn" compact inDialog />
                  </div>
                </div>
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="border border-gray-200 rounded p-2 bg-gray-50/30">
                <h3 className="text-[11px] font-bold mb-1 text-blue-700">Thông tin tuyển dụng</h3>
                <div className="grid grid-cols-4 gap-x-2 gap-y-1">
                  <div>
                    <label className="text-[10px] font-semibold text-black block mb-0.5">Kênh TD:</label>
                    <Combobox options={[{value:'Facebook',label:'Facebook'},{value:'Tiktok',label:'Tiktok'},{value:'ThongBaoCong',label:'Thông báo công'},{value:'NguoiThan',label:'Người thân'},{value:'Khac',label:'Khác'}]} value={kenhTuyenDung||''} onValueChange={(v)=>setKenhTuyenDung(v)} placeholder="Chọn" compact inDialog />
                  </div>
                  <div>
                    <label className="text-[10px] font-semibold text-black block mb-0.5">Trạng thái hồ sơ:</label>
                    <Combobox options={[{value:'Đầy đủ',label:'Đầy đủ'},{value:'Bổ sung',label:'Bổ sung'}]} value={formData.trangThai||''} onValueChange={(v)=>setFormData({...formData,trangThai:v})} placeholder="Chọn" compact inDialog />
                  </div>
                  <InputField label="Ngày hẹn PV" value={formData.ngayHenPhongVan} onChange={(v) => setFormData({...formData, ngayHenPhongVan: v})} type="date" />
                  <InputField label="Ngày đi làm" value={formData.ngayDiLamChinhThuc} onChange={(v) => setFormData({...formData, ngayDiLamChinhThuc: v})} type="date" />
                  <InputFieldWithKeyDown label="Số thẻ NGT" value={formData.soTheNguoiGioiThieu} onChange={handleReferrerCardChange} onKeyDown={handleReferrerCardKeyDown} />
                  <div className="col-span-2"><InputField label="Người GT" value={formData.hoTenNguoiGioiThieu} onChange={(v) => setFormData({...formData, hoTenNguoiGioiThieu: v})} disabled /></div>
                  <InputField label="ĐV NGT" value={formData.donViNguoiGioiThieu} onChange={(v) => setFormData({...formData, donViNguoiGioiThieu: v})} disabled />
                  <div />
                  <div className="col-span-4"><InputField label="Nguyện vọng" value={formData.nguyenVong} onChange={(v) => setFormData({...formData, nguyenVong: v})} /></div>
                </div>
              </div>
              <div className="border border-gray-200 rounded p-2 bg-gray-50/30">
                <h3 className="text-[11px] font-bold mb-1 text-blue-700">Kinh nghiệm làm việc</h3>
                <div className="space-y-1.5">
                  <div className="flex gap-4">
                    <label className="flex items-center gap-1 cursor-not-allowed opacity-60">
                      <input type="radio" checked={kinhNghiem==='dalamtyxuan'} disabled className="w-3 h-3 focus:ring-0 focus:ring-offset-0" />
                      <span className="text-[11px]">Đã làm việc tại Tỷ Xuân</span>
                    </label>
                    <label className="flex items-center gap-1 cursor-not-allowed opacity-60">
                      <input type="radio" checked={kinhNghiem==='landau'} disabled className="w-3 h-3 focus:ring-0 focus:ring-offset-0" />
                      <span className="text-[11px]">Lần đầu đến công ty làm việc</span>
                    </label>
                  </div>
                  <label className="flex items-center gap-1 cursor-pointer">
                    <input type="checkbox" checked={thiTayNghe} onChange={(e)=>setThiTayNghe(e.target.checked)} className="w-3 h-3 focus:ring-0 focus:ring-offset-0" />
                    <span className="text-[11px]">Thi tay nghề</span>
                  </label>
                  <div className="border border-gray-200 rounded bg-white">
                    <select
                      className="w-full px-2 py-1 text-[11px] border-none outline-none h-[100px] focus:ring-0 disabled:bg-gray-100 disabled:text-black disabled:cursor-not-allowed"
                      multiple
                      disabled
                    >
                      {nhanVienTruoc.map((history, index) => {
                        const startDate = new Date(history.date_Come_In)
                        const endDate = new Date(history.date_Work_End)
                        const isCurrentlyWorking = endDate.getFullYear() === 2099
                        const formatDate = (date: Date) => {
                          const day = String(date.getDate()).padStart(2, '0')
                          const month = String(date.getMonth() + 1).padStart(2, '0')
                          const year = date.getFullYear()
                          return `${day}/${month}/${year}`
                        }
                        const startDateStr = formatDate(startDate)
                        const endDateStr = isCurrentlyWorking ? 'Hiện tại(Đang làm việc)' : formatDate(endDate)
                        return (
                          <option key={index} value={history.person_Serial_Key}>
                            {history.person_Serial_Key} | {history.job_Name} | {history.department_Old_ID} | {startDateStr} - {endDateStr}
                          </option>
                        )
                      })}
                      {nhanVienTruoc.length === 0 && formData.cccd && formData.cccd.length === 12 && (
                        <option disabled>Không có lịch sử làm việc</option>
                      )}
                    </select>
                  </div>
                </div>
              </div>
              <div className="border border-gray-200 rounded p-2 bg-gray-50/30">
                <h3 className="text-[11px] font-bold mb-1 text-blue-700">Kết quả</h3>
                <div className="space-y-1.5">
                  <div className="grid grid-cols-2 gap-1">
                    <label className="flex items-center gap-1 cursor-pointer">
                      <input type="radio" checked={ketQua==='dat'} onChange={()=>setKetQua('dat')} className="w-3 h-3 focus:ring-0 focus:ring-offset-0" />
                      <span className="text-[11px]">Đạt</span>
                    </label>
                    <label className="flex items-center gap-1 cursor-pointer">
                      <input type="radio" checked={ketQua==='khongdat'} onChange={()=>setKetQua('khongdat')} className="w-3 h-3 focus:ring-0 focus:ring-offset-0" />
                      <span className="text-[11px]">Không đạt</span>
                    </label>
                    <label className="flex items-center gap-1 cursor-pointer">
                      <input type="radio" checked={ketQua==='doidiendien'} onChange={()=>setKetQua('doidiendien')} className="w-3 h-3 focus:ring-0 focus:ring-offset-0" />
                      <span className="text-[11px]">Đợi điện thoại</span>
                    </label>
                    <label className="flex items-center gap-1 cursor-pointer">
                      <input type="radio" checked={ketQua==='doibosung'} onChange={()=>setKetQua('doibosung')} className="w-3 h-3 focus:ring-0 focus:ring-offset-0" />
                      <span className="text-[11px]">Đợi bổ sung</span>
                    </label>
                    <label className="flex items-center gap-1 cursor-pointer">
                      <input type="radio" checked={ketQua==='henpv'} onChange={()=>setKetQua('henpv')} className="w-3 h-3 focus:ring-0 focus:ring-offset-0" />
                      <span className="text-[11px]">Hẹn PV</span>
                    </label>
                    <label className="flex items-center gap-1 cursor-pointer">
                      <input type="radio" checked={ketQua==='baoluu'} onChange={()=>setKetQua('baoluu')} className="w-3 h-3 focus:ring-0 focus:ring-offset-0" />
                      <span className="text-[11px]">Bảo lưu</span>
                    </label>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="text-[10px] font-semibold text-black block mb-0.5">Phỏng vấn khác:</label>
                      <textarea
                        value={formData.ghiChu || ''}
                        onChange={(e) => setFormData({...formData, ghiChu: e.target.value})}
                        className="w-full px-2 py-1 border border-gray-300 rounded text-[11px] leading-tight min-h-[50px] resize-y"
                        placeholder="Nhập nội dung..."
                      />
                    </div>
                    <div>
                      <label className="text-[10px] font-semibold text-black block mb-0.5">Ghi chú:</label>
                      <textarea
                        value={remark}
                        onChange={(e) => setRemark(e.target.value)}
                        className="w-full px-2 py-1 border border-gray-300 rounded text-[11px] leading-tight min-h-[50px] resize-y"
                        placeholder="Nhập ghi chú..."
                      />
                    </div>
                  </div>
                </div>
              </div>
              <div className="border border-gray-200 rounded p-2 bg-gray-50/30">
                <h3 className="text-[11px] font-bold mb-1 text-blue-700">In phiếu</h3>
                <div className="flex items-center gap-4">
                  <label className="flex items-center gap-1 cursor-pointer">
                    <input type="radio" checked={loaiPhieu==='tuyendung'} onChange={()=>setLoaiPhieu('tuyendung')} className="w-3 h-3 focus:ring-0 focus:ring-offset-0" />
                    <span className="text-[11px]">Phiếu tuyển dụng</span>
                  </label>
                  <label className="flex items-center gap-1 cursor-pointer">
                    <input type="radio" checked={loaiPhieu==='dattuyen'} onChange={()=>setLoaiPhieu('dattuyen')} className="w-3 h-3 focus:ring-0 focus:ring-offset-0" />
                    <span className="text-[11px]">Phiếu đạt tuyển</span>
                  </label>
                  <label className="flex items-center gap-1 cursor-pointer">
                    <input type="radio" checked={loaiPhieu==='hen'} onChange={()=>setLoaiPhieu('hen')} className="w-3 h-3 focus:ring-0 focus:ring-offset-0" />
                    <span className="text-[11px]">Phiếu hẹn</span>
                  </label>
                  <Button variant="outline" size="sm" onClick={handlePrint} className="!h-7 !text-xs ml-auto">In</Button>
                </div>
              </div>
            </div>
          </div>
        </div>

        <DialogFooter className="pt-1">
          {readonly ? (
            <div className="flex items-center justify-between w-full">
              <div className="flex items-center gap-2 text-xs text-red-600">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" /></svg>
                <span>Hồ sơ đã xác nhận, không thể chỉnh sửa</span>
              </div>
              <Button variant="outline" size="sm" onClick={() => onOpenChange(false)} className="!h-7 !text-xs">Đóng</Button>
            </div>
          ) : (
            <div className="flex gap-1">
              <Button variant="outline" size="sm" onClick={() => onOpenChange(false)} className="!h-7 !text-xs">Hủy</Button>
              <Button size="sm" onClick={handleSubmit} disabled={isEditing ? !hasChanges || !isGenderValid() : !formData.hoTen?.trim() || !formData.cccd?.trim() || formData.cccd.length !== 12 || !formData.ngayCap?.trim() || !isGenderValid()} className="!bg-blue-600 hover:!bg-blue-700 !h-7 !text-xs disabled:opacity-50 disabled:cursor-not-allowed">Lưu</Button>
            </div>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>

    <WorkingPersonAlertDialog 
      open={!!workingPersonWarning} 
      onOpenChange={(open) => !open && setWorkingPersonWarning(null)} 
      data={workingPersonWarning}
      onContinue={() => setWorkingPersonWarning(null)}
    />

    {/* Blacklist warning dialog */}
    <Dialog open={blacklistWarning} onOpenChange={setBlacklistWarning}>
      <DialogContent className="max-w-sm z-[10000]" onInteractOutside={(e) => e.preventDefault()}>
        <DialogHeader>
          <DialogTitle className="text-lg font-bold text-red-600">🚫 Cảnh báo</DialogTitle>
        </DialogHeader>
        
        <div className="space-y-4">
          <p className="text-sm text-gray-700"><strong>Nhân sự này nằm trong danh sách đen</strong></p>
          <div className="bg-red-50 border border-red-200 rounded p-3">
            <p className="text-sm text-red-700">
              <strong>Không thể tiếp tục tuyển dụng</strong>
            </p>
          </div>
        </div>

        <DialogFooter>
          <Button size="sm" onClick={() => setBlacklistWarning(false)} className="!bg-gray-600 hover:!bg-gray-700 !h-7 !text-xs !text-white">Đóng</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>    </>
  )
}