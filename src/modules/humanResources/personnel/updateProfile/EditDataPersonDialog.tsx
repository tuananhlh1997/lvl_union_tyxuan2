import { useState, useEffect } from 'react'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, VisuallyHidden } from '@/components/ui/dialog'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Button } from '@/components/ui/button'
import { Combobox } from '@/components/ui/combobox'
import { useToast } from '@/components/ui/use-toast'
import { useEducations } from '@/modules/category/education/hooks'
import { useQualifications } from '@/modules/category/qualification/hooks'
import { useForeignLanguages } from '@/modules/category/foreignLanguage/hooks'
import { useStates } from '@/modules/category/state/hooks'
import { useComputerSkills } from '@/modules/category/computerSkill/hooks'
import { useNations } from '@/modules/category/nation/hooks'
import { useReligions } from '@/modules/category/religion/hooks'
import { useMedicalPlaces } from '@/modules/humanResources/medicalRegister/medicalRegisterHooks'
import { useJobs } from '@/modules/category/job/hooks'
import { usePositions } from '@/modules/category/position/hooks'
import { useProvinces } from '@/modules/category/province/hooks'
import { useProvincesNew } from '@/modules/category/province/hooksNew'
import type { ProvinceNew } from '@/modules/category/province/api'
import { useDistricts } from '@/modules/category/district/hooks'
import { useWards } from '@/modules/category/ward/hooks'
import { useWardsNew } from '@/modules/category/ward/hooksNew'
import type { WardNew } from '@/modules/category/ward/api'
import type { DataPerson } from './api'
import { checkBlacklistApi, checkMonthsSinceQuitApi, updateDataPersonApi, checkGenderApi, getServerTimeApi } from './api'
import { formatDateForInput, formatDateDisplay } from './utils'
import { InputField } from './InputField'
import { QRCodeComponent } from './QRCodeComponent'
import type { AddressData, NewFormatData } from './types'

interface EditDataPersonDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  data: DataPerson | null
  onSuccess?: (updatedItem: DataPerson) => void
}

export default function EditDataPersonDialog({ open, onOpenChange, data, onSuccess }: EditDataPersonDialogProps) {
  const { toast } = useToast()
  const { data: educations = [] } = useEducations()
  const { data: qualifications = [] } = useQualifications()
  const { data: foreignLanguages = [] } = useForeignLanguages()
  const { data: states = [] } = useStates()
  const { data: computerSkills = [] } = useComputerSkills()
  const { data: nations = [] } = useNations()
  const { data: religions = [] } = useReligions()
  const { data: medicalPlaces = [] } = useMedicalPlaces()
  const { data: jobs = [] } = useJobs()
  const { data: positions = [] } = usePositions()
  const { data: provinces = [] } = useProvinces()
  const { data: provincesNew = [] } = useProvincesNew()
  const [formData, setFormData] = useState<Partial<DataPerson>>({})
  const [originalData, setOriginalData] = useState<Partial<DataPerson>>({})
  const [showPhoto, setShowPhoto] = useState(true)
  const [isYearOnly, setIsYearOnly] = useState(false)
  const [showConfirmDialog, setShowConfirmDialog] = useState(false)
  const [confirmMessage, setConfirmMessage] = useState('')
  const [confirmType, setConfirmType] = useState<'blacklist' | 'quit'>('quit')
  const [useNewAddressFormat, setUseNewAddressFormat] = useState(false)
  const [addressData, setAddressData] = useState<AddressData>({
    soNhaTT: '',
    tinhTT: '',
    huyenTT: '',
    xaTT: '',
    tinhQQ: '',
    huyenQQ: '',
    xaQQ: '',
    diaChiTT: '',
    diaChiQQ: ''
  })
  const [newFormatData, setNewFormatData] = useState<NewFormatData>({
    tinhTT_New: '',
    xaTT_New: '',
    tinhQQ_New: '',
    xaQQ_New: '',
    soNhaTT_New: ''
  })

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

  const nationOptions = (Array.isArray(nations) ? nations : []).map(nation => ({
    value: nation.nation_Name,
    label: nation.nation_Name
  }))

  const religionOptions = (Array.isArray(religions) ? religions : []).map(religion => ({
    value: religion.religion_Name,
    label: religion.religion_Name
  }))

  const medicalPlaceOptions = (Array.isArray(medicalPlaces) ? medicalPlaces : []).map(place => ({
    value: place.medical_Place_ID,
    label: place.medical_Place_Name
  }))

  const jobOptions = (Array.isArray(jobs) ? jobs : []).map(job => ({
    value: job.job_Name,
    label: job.job_Name
  }))

  const positionOptions = (Array.isArray(positions) ? positions : []).map(pos => ({
    value: pos.position_ID,
    label: pos.position_Name
  }))

  const provinceOptions = (Array.isArray(provinces) ? provinces : []).map(prov => ({
    value: prov.province_ID,
    label: prov.province_Name
  }))

  const provinceNewOptions = (provincesNew || []).map((prov: ProvinceNew) => ({
    value: prov.province_ID_NEW,
    label: prov.province_Name_NEW
  }))

  // Check if should use new address format based on nV_NGAYCAP
  const isAfterJuly2025 = formData.nV_NGAYCAP ? new Date(formData.nV_NGAYCAP) >= new Date('2025-07-01') : false

  const { data: districts = [] } = useDistricts(formData.provinces_ID || '')
  const { data: wards = [] } = useWards(formData.provinces_ID || '', formData.district_ID || '')
  const { data: districtsQQ = [] } = useDistricts(formData.provinces_ID_QQ || '')
  const { data: wardsQQ = [] } = useWards(formData.provinces_ID_QQ || '', formData.district_ID_QQ || '')
  const { data: wardsTT_New = [] } = useWardsNew(newFormatData.tinhTT_New || '')
  const { data: wardsQQ_New = [] } = useWardsNew(newFormatData.tinhQQ_New || '')

  const districtOptions = (Array.isArray(districts) ? districts : []).map(dist => ({
    value: dist.district_ID,
    label: dist.district_Name
  }))

  const wardOptions = (Array.isArray(wards) ? wards : []).map(ward => ({
    value: ward.ward_ID,
    label: ward.ward_Name
  }))

  const districtQQOptions = (Array.isArray(districtsQQ) ? districtsQQ : []).map(dist => ({
    value: dist.district_ID,
    label: dist.district_Name
  }))

  const wardQQOptions = (Array.isArray(wardsQQ) ? wardsQQ : []).map(ward => ({
    value: ward.ward_ID,
    label: ward.ward_Name
  }))

  const wardTT_NewOptions = (Array.isArray(wardsTT_New) ? wardsTT_New : []).map((ward: WardNew) => ({
    value: String(ward.ward_ID_NEW),
    label: ward.ward_Name_NEW
  }))

  const wardQQ_NewOptions = (Array.isArray(wardsQQ_New) ? wardsQQ_New : []).map((ward: WardNew) => ({
    value: String(ward.ward_ID_NEW),
    label: ward.ward_Name_NEW
  }))

  useEffect(() => {
    if (open && data) {
      const initialData = {
        ...data,
        loaidienthoai_MA: data.loaidienthoaI_MA || data.loaidienthoai_MA,
        nV_HONNHAN: data.nV_HONNHAN || '4',
        thuongtrU_MOI: data.thuongtrU_MOI || '',
        quequaN_MOI: data.quequaN_MOI || ''
      }
      setFormData(initialData)
      setOriginalData(initialData)
      setIsYearOnly(data.is_Year_Born || false)
      setUseNewAddressFormat(false)
      setAddressData({
        soNhaTT: data.numberHouse || '',
        tinhTT: '',
        huyenTT: '',
        xaTT: '',
        tinhQQ: '',
        huyenQQ: '',
        xaQQ: '',
        diaChiTT: data.thuongtrU_MOI || '',
        diaChiQQ: data.quequaN_MOI || ''
      })
      setNewFormatData({
        tinhTT_New: data.provinces_ID_F || '',
        xaTT_New: data.ward_ID_F ? String(data.ward_ID_F) : '',
        tinhQQ_New: data.provinces_ID_QQ_F || '',
        xaQQ_New: data.ward_ID_QQ_F ? String(data.ward_ID_QQ_F) : '',
        soNhaTT_New: data.numberHouse_F || ''
      })
    }
  }, [open, data])

  useEffect(() => {
    if (newFormatData.tinhTT_New || newFormatData.xaTT_New) return
    if (!wards.length || !districts.length || !formData.provinces_ID) return
    if (!formData.ward_ID && !formData.district_ID) return

    const ward = wards.find(w => w.ward_ID === formData.ward_ID)
    const district = districts.find(d => d.district_ID === formData.district_ID)
    const province = provinces.find(p => p.province_ID === formData.provinces_ID)

    const parts = []
    if (addressData.soNhaTT) parts.push(addressData.soNhaTT)
    if (ward) parts.push(ward.ward_Name)
    if (district) parts.push(district.district_Name)
    if (province) parts.push(province.province_Name)

    const newAddress = parts.join(', ')
    if (newAddress && newAddress !== formData.thuongtrU_MOI) {
      setFormData(prev => ({ ...prev, thuongtrU_MOI: newAddress }))
    }
  }, [formData.ward_ID, formData.district_ID, formData.provinces_ID, addressData.soNhaTT, wards, districts, newFormatData.tinhTT_New, newFormatData.xaTT_New])

  useEffect(() => {
    if (newFormatData.tinhQQ_New || newFormatData.xaQQ_New) return
    if (!wardsQQ.length || !districtsQQ.length || !formData.provinces_ID_QQ) return
    if (!formData.ward_ID_QQ && !formData.district_ID_QQ) return

    const ward = wardsQQ.find(w => w.ward_ID === formData.ward_ID_QQ)
    const district = districtsQQ.find(d => d.district_ID === formData.district_ID_QQ)
    const province = provinces.find(p => p.province_ID === formData.provinces_ID_QQ)

    const parts = []
    if (ward) parts.push(ward.ward_Name)
    if (district) parts.push(district.district_Name)
    if (province) parts.push(province.province_Name)

    const newAddress = parts.join(', ')
    if (newAddress && newAddress !== formData.quequaN_MOI) {
      setFormData(prev => ({ ...prev, quequaN_MOI: newAddress }))
    }
  }, [formData.ward_ID_QQ, formData.district_ID_QQ, formData.provinces_ID_QQ, wardsQQ, districtsQQ, newFormatData.tinhQQ_New, newFormatData.xaQQ_New])

  useEffect(() => {
    if (!newFormatData.tinhTT_New) return

    const ward = wardsTT_New.find((w: WardNew) => String(w.ward_ID_NEW) === newFormatData.xaTT_New)
    const province = (provincesNew || []).find((p: ProvinceNew) => p.province_ID_NEW === newFormatData.tinhTT_New)

    const parts = []
    if ((newFormatData as any).soNhaTT_New) parts.push((newFormatData as any).soNhaTT_New)
    if (ward) parts.push(ward.ward_Name_NEW)
    if (province) parts.push(province.province_Name_NEW)

    const newAddress = parts.join(', ')
    if (newAddress && newAddress !== formData.thuongtrU_MOI) {
      setFormData(prev => ({ ...prev, thuongtrU_MOI: newAddress }))
    }
  }, [newFormatData.xaTT_New, newFormatData.tinhTT_New, (newFormatData as any).soNhaTT_New, wardsTT_New, provincesNew])

  useEffect(() => {
    if (!newFormatData.tinhQQ_New) return

    const ward = wardsQQ_New.find((w: WardNew) => String(w.ward_ID_NEW) === newFormatData.xaQQ_New)
    const province = (provincesNew || []).find((p: ProvinceNew) => p.province_ID_NEW === newFormatData.tinhQQ_New)

    const parts = []
    if (ward) parts.push(ward.ward_Name_NEW)
    if (province) parts.push(province.province_Name_NEW)

    const newAddress = parts.join(', ')
    if (newAddress && newAddress !== formData.quequaN_MOI) {
      setFormData(prev => ({ ...prev, quequaN_MOI: newAddress }))
    }
  }, [newFormatData.xaQQ_New, newFormatData.tinhQQ_New, wardsQQ_New, provincesNew])

  const normalizeValue = (val: any) => val || ''

  const hasChanges = Object.keys(formData).some(key =>
    normalizeValue(formData[key as keyof typeof formData]) !== normalizeValue(originalData[key as keyof typeof originalData])
  ) ||
    JSON.stringify(newFormatData) !== JSON.stringify({
      tinhTT_New: data?.provinces_ID_F || '',
      xaTT_New: data?.ward_ID_F ? String(data.ward_ID_F) : '',
      tinhQQ_New: data?.provinces_ID_QQ_F || '',
      xaQQ_New: data?.ward_ID_QQ_F ? String(data.ward_ID_QQ_F) : '',
      soNhaTT_New: data?.numberHouse_F || ''
    }) ||
    normalizeValue(addressData.soNhaTT) !== normalizeValue(data?.numberHouse)

  const handleSubmit = async () => {
    if (!hasChanges) {
      return
    }

    if (formData.nV_NGAYSINHTT) {
      try {
        const serverTimeRes = await getServerTimeApi()
        const serverTime = new Date(serverTimeRes.data.data)
        const birthDate = new Date(formData.nV_NGAYSINHTT)
        const age = serverTime.getFullYear() - birthDate.getFullYear()
        const monthDiff = serverTime.getMonth() - birthDate.getMonth()
        const dayDiff = serverTime.getDate() - birthDate.getDate()
        const actualAge = monthDiff < 0 || (monthDiff === 0 && dayDiff < 0) ? age - 1 : age

        if (actualAge < 18) {
          toast({ title: 'Lỗi', description: 'Nhân viên chưa đủ 18 tuổi', variant: 'destructive' })
          return
        }
      } catch (err) {
        toast({ title: 'Lỗi', description: 'Không thể lấy giờ server', variant: 'destructive' })
        return
      }
    }

    if (formData.cccd && formData.nV_NGAYSINHTT) {
      try {
        const genderRes = await checkGenderApi({
          dateBorn: formData.nV_NGAYSINHTT,
          cccd: formData.cccd,
          gender: formData.nV_GIOITINH === true
        })
        if (genderRes.data.data === false) {
          toast({ title: 'Lỗi', description: 'Giới tính không khớp với CCCD và ngày sinh', variant: 'destructive' })
          return
        }
      } catch (err: any) {
        toast({ title: 'Lỗi', description: err.response?.data?.messageVi || 'Kiểm tra giới tính thất bại', variant: 'destructive' })
        return
      }
    }

    const idNumber = formData.cccd || formData.nV_CMND
    if (idNumber) {
      try {
        const res = await checkBlacklistApi(idNumber)
        if (res.data.data === true) {
          setConfirmType('blacklist')
          setConfirmMessage('Người này có trong danh sách đen. Tiếp tục?')
          setShowConfirmDialog(true)
          return
        }
      } catch (err) {
        // Silent error
      }

      try {
        const quitRes = await checkMonthsSinceQuitApi(idNumber)
        const months = quitRes.data.data
        if (months > 0 && months < 6) {
          setConfirmType('quit')
          setConfirmMessage(`Người này mới thôi việc ${months} tháng (chưa đủ 6 tháng). Tiếp tục?`)
          setShowConfirmDialog(true)
          return
        }
      } catch (err) {
        // Silent error
      }
    }

    performSave()
  }

  const performSave = async () => {
    try {
      const religion = religions.find(r => r.religion_Name === formData.tG_MA)
      const nation = nations.find(n => n.nation_Name === formData.dT_MA)

      let modifiedUser = 'system'
      try {
        const authState = JSON.parse(localStorage.getItem('auth-storage') || '{}')
        modifiedUser = authState?.state?.user?.user_ID || 'system'
      } catch (e) {
        // Fallback to system
      }

      const updatePayload = {
        magneticcard_ID: formData.nV_MATU || '',
        person_Name: formData.person_Name,
        gender: formData.nV_GIOITINH === true,
        birthday: formData.nV_NGAYSINHTT,
        id: formData.nV_CMND || '',
        is_Year_Born: isYearOnly,
        identification: formData.nV_DINHDANH,
        cccd: formData.cccd,
        modified_User: modifiedUser,
        birth_Place: formData.nV_NOISINH,
        nationality_Serial_Key: formData.qT_MA,
        nation_Serial_Key: nation?.nation_Serial_Key || formData.dT_MA,
        religion_Serial_Key: religion?.religion_Serial_Key || formData.tG_MA,
        married: formData.nV_HONNHAN === '5' ? '5' : '4',
        number_Child: formData.nV_SOCON || 0,
        iD_Day: formData.nV_NGAYCAP,
        iD_Place: formData.nV_NOICAP,
        mobilephone_Number: formData.nV_DTDIDONG,
        home_Phone: formData.nV_DTNHARIENG,
        education: formData.hV_MA,
        specialize: formData.cM_MA,
        foreign_Language_ID: formData.nN_MA,
        computer_Skill_ID: formData.tH_MA,
        type_Telephone: formData.loaidienthoai_MA,
        health_Examination_Place_ID: formData.health_Examination_Place_ID,
        address_Live: formData.nV_DIACHI,
        staying_Address: formData.nV_THUONGTRU,
        provinces_ID: formData.provinces_ID,
        district_ID: formData.district_ID,
        ward_ID: formData.ward_ID,
        numberHouse: addressData.soNhaTT,
        provinces_ID_QQ: formData.provinces_ID_QQ,
        district_ID_QQ: formData.district_ID_QQ,
        ward_ID_QQ: formData.ward_ID_QQ,
        bshs: formData.bshs || 0,
        content_BSHS: formData.noidungbs,
        is_Party: formData.dangvien || false,
        date_Join_Party: formData.ngayvaodang,
        hlhtnvn: formData.tnvn === 'true',
        address_Live_F: formData.quequaN_MOI,
        staying_Address_F: formData.thuongtrU_MOI,
        provinces_ID_F: newFormatData.tinhTT_New,
        ward_ID_F: newFormatData.xaTT_New,
        numberHouse_F: (newFormatData as any).soNhaTT_New,
        provinces_ID_QQ_F: newFormatData.tinhQQ_New,
        ward_ID_QQ_F: newFormatData.xaQQ_New,
        is_Disability: (formData as any).khuyetTat || false,
        disability_Date: (formData as any).ngayKhuyetTat
      }

      await updateDataPersonApi(formData.person_ID!, updatePayload as any)
      toast({ title: 'Thành công', description: 'Cập nhật thông tin thành công', variant: 'success' })
      onOpenChange(false)

      // Calculate age for optimistic update
      let newAge = data?.age
      if (formData.nV_NGAYSINHTT) {
        const birthDate = new Date(formData.nV_NGAYSINHTT)
        const now = new Date()
        let age = now.getFullYear() - birthDate.getFullYear()
        const m = now.getMonth() - birthDate.getMonth()
        if (m < 0 || (m === 0 && now.getDate() < birthDate.getDate())) {
          age--
        }
        newAge = age
      }

      // Find province name for tT_MA (assuming tT_MA displays Province Name in grid)
      const selectedProvince = provinces.find(p => p.province_ID === formData.provinces_ID)

      // Find names for Place of Birth and Place of Issue if they are IDs
      const birthPlaceProvince = provinces.find(p => p.province_ID === formData.nV_NOISINH)
      const issuePlaceProvince = provinces.find(p => p.province_ID === formData.nV_NOICAP)

      // Construct updated item with all original data + edited form data
      const updatedItem: DataPerson = {
        ...data,
        ...formData,
        person_ID: data!.person_ID, // Ensure person_ID is always from original data

        // --- Derived / Logic Mappings ---
        nV_NGAYSINH: formData.nV_NGAYSINHTT || data?.nV_NGAYSINH,
        age: newAge,

        // Address: Optimistically show the NEW address string
        nV_DIACHI: formData.quequaN_MOI || data?.nV_DIACHI,
        nV_THUONGTRU: formData.thuongtrU_MOI || data?.nV_THUONGTRU,

        // Province Name for Tinh Thanh column
        tT_MA: selectedProvince?.province_Name || data?.tT_MA,

        // Place Names (if user selected new provinces)
        nV_NOISINH: birthPlaceProvince?.province_Name || formData.nV_NOISINH || data?.nV_NOISINH,
        nV_NOICAP: issuePlaceProvince?.province_Name || formData.nV_NOICAP || data?.nV_NOICAP,

        // --- Identity ---
        nV_CMND: formData.nV_CMND,
        cccd: formData.cccd,
        nV_DINHDANH: formData.nV_DINHDANH,
        nV_NGAYCAP: formData.nV_NGAYCAP,

        // --- Personal Info ---
        person_Name: formData.person_Name,
        nV_MATU: formData.nV_MATU,
        nV_GIOITINH: formData.nV_GIOITINH,
        nV_HONNHAN: formData.nV_HONNHAN,
        nV_SOCON: formData.nV_SOCON,
        qT_MA: formData.qT_MA,
        dT_MA: formData.dT_MA,
        tG_MA: formData.tG_MA,

        // --- Contact ---
        nV_DTNHARIENG: formData.nV_DTNHARIENG,
        nV_DTDIDONG: formData.nV_DTDIDONG,
        loaidienthoai_MA: formData.loaidienthoai_MA,

        // --- Qualifications ---
        hV_MA: formData.hV_MA,
        cM_MA: formData.cM_MA,
        nN_MA: formData.nN_MA,
        tH_MA: formData.tH_MA,

        // --- Medical ---
        health_Examination_Place_ID: formData.health_Examination_Place_ID,

        // --- Organization / Political ---
        dangvien: formData.dangvien,
        ngayvaodang: formData.ngayvaodang,
        tnvn: formData.tnvn, // hlhtnvn in payload, tnvn in formData

        // --- Other Form Data (Address IDs, etc - kept via ...formData) ---
        provinces_ID: formData.provinces_ID,
        district_ID: formData.district_ID,
        ward_ID: formData.ward_ID,
        provinces_ID_QQ: formData.provinces_ID_QQ,
        district_ID_QQ: formData.district_ID_QQ,
        ward_ID_QQ: formData.ward_ID_QQ,

        // New Address Format Fields
        provinces_ID_F: newFormatData.tinhTT_New,
        ward_ID_F: newFormatData.xaTT_New,
        numberHouse_F: (newFormatData as any).soNhaTT_New,
        provinces_ID_QQ_F: newFormatData.tinhQQ_New,
        ward_ID_QQ_F: newFormatData.xaQQ_New,

        // Ensure new address strings are present as specific fields if needed
        quequaN_MOI: formData.quequaN_MOI,
        thuongtrU_MOI: formData.thuongtrU_MOI,

        bshs: formData.bshs,
        noidungbs: formData.noidungbs,
      } as DataPerson
      onSuccess?.(updatedItem)
    } catch (err: any) {
      toast({ title: 'Lỗi', description: err.response?.data?.messageVi || 'Cập nhật thất bại', variant: 'destructive' })
    }
  }

  if (!data) return null

  return (
    <>
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="max-w-[65vw] h-[79vh] p-0 flex flex-col gap-0 overflow-hidden" onInteractOutside={(e) => e.preventDefault()} onEscapeKeyDown={(e) => e.preventDefault()} aria-describedby={undefined}>
          <VisuallyHidden><DialogTitle>Chỉnh sửa thông tin nhân viên</DialogTitle></VisuallyHidden>
          {/* Header - Compact */}
          <div className="flex items-center justify-between px-4 py-2.5 bg-blue-600 flex-shrink-0">
            <div className="flex items-center gap-3">
              <span className="text-sm font-medium text-white">
                Chỉnh sửa thông tin nhân viên - <span className={formData.nV_THOIVIEC ? "text-red-200" : ""}>{formData.person_ID} - {formData.person_Name}</span>
              </span>
              {formData.khu && (
                <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${formData.khu === 'A' ? 'text-red-600 bg-white' : 'text-blue-600 bg-white'}`}>Khu {formData.khu}</span>
              )}
            </div>
            <div className="flex items-center gap-4">
              <label className="flex items-center gap-1.5 cursor-pointer text-white">
                <input
                  type="checkbox"
                  checked={showPhoto}
                  onChange={(e) => setShowPhoto(e.target.checked)}
                  className="w-3.5 h-3.5 outline-none focus:outline-none focus:ring-0 focus:ring-offset-0 rounded bg-white text-blue-600"
                />
                <span className="text-[11px] font-medium">Hiện ảnh</span>
              </label>
              <button onClick={() => onOpenChange(false)} className="text-white/80 hover:text-white text-lg leading-none">&times;</button>
            </div>
          </div>
          <div className="p-3 flex-1 overflow-hidden flex flex-col">

            <div className="flex gap-2 flex-1 overflow-hidden">
              {showPhoto && (
                <div className="flex flex-col gap-2">
                  <img
                    src={`http://192.168.60.13/HRIS_PersonPhoto/${data.person_ID}.jpg`}
                    alt={data.person_Name || 'Ảnh nhân viên'}
                    className="w-32 h-40 object-cover rounded border-2 border-gray-300"
                    onError={(e) => {
                      const img = e.currentTarget
                      if (img.src.endsWith('.jpg')) {
                        img.src = `http://192.168.60.13/HRIS_PersonPhoto/${data.person_ID}.png`
                      } else {
                        img.src = 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="128" height="160"%3E%3Crect fill="%23ddd" width="128" height="160"/%3E%3Ctext fill="%23999" x="50%25" y="50%25" text-anchor="middle" dy=".3em" font-size="14"%3ENo Image%3C/svg%3E'
                      }
                    }}
                  />
                  <div className="border border-gray-200 rounded p-1.5 bg-blue-50/50 w-32">
                    <div className="text-[9px] text-gray-700 space-y-0.5">
                      <div className="flex justify-between items-center"><span className="text-gray-600 flex-shrink-0">CV:</span> <span className="font-semibold truncate ml-1">{formData.cV_TEN || '-'}</span></div>
                      <div className="flex justify-between items-center"><span className="text-gray-600 flex-shrink-0">Chức vụ:</span> <span className="font-semibold truncate ml-1">{positions.find(p => p.position_ID === formData.cvU_MA)?.position_Name || formData.cvU_MA || '-'}</span></div>
                      <div className="flex justify-between"><span className="text-gray-600">Ngày vào:</span> <span>{formatDateDisplay(formData.nV_NGAYVAO)}</span></div>
                      <div className="flex justify-between"><span className="text-gray-600">Ngày BN:</span> <span>{formatDateDisplay(formData.nV_NGAYBONHIEM)}</span></div>
                      <div className="flex justify-between"><span className="text-gray-600">Trạng thái:</span> <span className={formData.nV_THOIVIEC ? "font-semibold text-red-600" : "font-semibold text-green-600"}>{formData.nV_THOIVIEC ? 'Thôi việc' : 'Đi làm'}</span></div>
                      {formData.nV_THOIVIEC && <div className="flex justify-between">
                        <span className="text-gray-600">Ngày TV:</span> <span className="text-red-600">{formatDateDisplay(formData.nV_NGAYTV)}</span></div>}
                    </div>
                  </div>
                  <QRCodeComponent data={formData} positions={positions} />
                </div>
              )}

              <div className="flex-1 flex flex-col overflow-hidden">
                <Tabs defaultValue="basic" className="w-full flex flex-col flex-1 overflow-hidden">
                  <TabsList className="inline-flex h-8 items-center justify-start rounded-md p-0.5 flex-shrink-0 w-full" style={{ backgroundColor: '#eff6ff' }}>
                    <TabsTrigger value="basic" className="text-xs px-3 py-1 data-[state=active]:bg-blue-600 data-[state=active]:text-white data-[state=active]:shadow-sm">Thông tin chính</TabsTrigger>
                    <TabsTrigger value="contract" className="text-xs px-3 py-1 data-[state=active]:bg-blue-600 data-[state=active]:text-white data-[state=active]:shadow-sm">Thông tin công việc</TabsTrigger>
                  </TabsList>

                  <TabsContent value="basic" className="mt-1.5 flex-1 overflow-y-auto pr-2">
                    <div className="grid grid-cols-2 gap-x-4 gap-y-1.5 h-full">
                      <div className="space-y-1.5 flex flex-col">
                        <div className="border border-gray-200 rounded p-2 bg-gray-50/30">
                          <h3 className="text-[11px] font-bold mb-1 text-blue-700">Thông tin cơ bản</h3>
                          <div className="grid grid-cols-4 gap-x-2 gap-y-1">
                            <InputField label="Mã NV" value={formData.person_ID} onChange={(v) => setFormData({ ...formData, person_ID: v })} disabled />
                            <div className="col-span-2">
                              <InputField label="Họ và tên" value={formData.person_Name} onChange={(v) => setFormData({ ...formData, person_Name: v })} />
                            </div>
                            <InputField label="Đơn vị" value={formData.dV_MA} onChange={(v) => setFormData({ ...formData, dV_MA: v })} disabled />
                            <InputField label="Mã từ" value={formData.nV_MATU} onChange={(v) => setFormData({ ...formData, nV_MATU: v })} />
                            <div>
                              <label className="text-[10px] font-semibold text-black block mb-0.5">Giới tính:</label>
                              <div className="flex gap-3 h-[27px] items-center">
                                <label className="flex items-center gap-1 cursor-pointer">
                                  <input
                                    type="radio"
                                    checked={formData.nV_GIOITINH === true}
                                    onChange={() => setFormData({ ...formData, nV_GIOITINH: true })}
                                    className="w-3 h-3 outline-none focus:outline-none focus:ring-0 focus:ring-offset-0 align-middle"
                                  />
                                  <span className="text-[11px] leading-none">Nam</span>
                                </label>
                                <label className="flex items-center gap-1 cursor-pointer">
                                  <input
                                    type="radio"
                                    checked={formData.nV_GIOITINH === false}
                                    onChange={() => setFormData({ ...formData, nV_GIOITINH: false })}
                                    className="w-3 h-3 outline-none focus:outline-none focus:ring-0 focus:ring-offset-0 align-middle"
                                  />
                                  <span className="text-[11px] leading-none">Nữ</span>
                                </label>
                              </div>
                            </div>
                            <div>
                              <label className="text-[10px] font-semibold text-black block mb-0.5 flex items-center">
                                Ngày sinh:
                                <label className="ml-2 inline-flex items-center gap-1 cursor-pointer">
                                  <input
                                    type="checkbox"
                                    checked={isYearOnly}
                                    onChange={(e) => {
                                      setIsYearOnly(e.target.checked)
                                      setFormData({ ...formData, is_Year_Born: e.target.checked })
                                    }}
                                    className="w-3 h-3 outline-none focus:outline-none focus:ring-0 focus:ring-offset-0"
                                  />
                                  <span className="text-[10px] font-normal">Năm</span>
                                </label>
                              </label>
                              <div className="relative">
                                <input
                                  type="number"
                                  value={formData.nV_NGAYSINHTT ? new Date(formData.nV_NGAYSINHTT).getFullYear() : ''}
                                  onChange={(e) => setFormData({ ...formData, nV_NGAYSINHTT: `${e.target.value}-01-01` })}
                                  placeholder="Năm"
                                  className="w-full px-2 py-0.5 border border-gray-300 rounded text-[11px] leading-tight h-[27px]"
                                  style={{ display: isYearOnly ? 'block' : 'none' }}
                                />
                                <input
                                  type="date"
                                  value={formatDateForInput(formData.nV_NGAYSINHTT)}
                                  onChange={(e) => setFormData({ ...formData, nV_NGAYSINHTT: e.target.value })}
                                  className="w-full px-2 py-0.5 border border-gray-300 rounded text-[11px] leading-tight h-[27px]"
                                  style={{ display: isYearOnly ? 'none' : 'block' }}
                                />
                              </div>
                            </div>
                            <div className="col-span-2">
                              <label className="text-[10px] font-semibold text-black block mb-0.5">Hôn nhân / Số con:</label>
                              <div className="flex gap-2 h-[27px] items-center">
                                <label className="flex items-center gap-1 cursor-pointer">
                                  <input
                                    type="radio"
                                    checked={formData.nV_HONNHAN === '5'}
                                    onChange={() => setFormData({ ...formData, nV_HONNHAN: '5' })}
                                    className="w-3 h-3 outline-none focus:outline-none focus:ring-0 focus:ring-offset-0 align-middle"
                                  />
                                  <span className="text-[11px] leading-none">Có</span>
                                </label>
                                <label className="flex items-center gap-1 cursor-pointer">
                                  <input
                                    type="radio"
                                    checked={formData.nV_HONNHAN === '4'}
                                    onChange={() => setFormData({ ...formData, nV_HONNHAN: '4' })}
                                    className="w-3 h-3 outline-none focus:outline-none focus:ring-0 focus:ring-offset-0 align-middle"
                                  />
                                  <span className="text-[11px] leading-none">Chưa</span>
                                </label>
                                <input
                                  type="number"
                                  value={formData.nV_SOCON || ''}
                                  onChange={(e) => setFormData({ ...formData, nV_SOCON: Number(e.target.value) })}
                                  className="w-14 h-[27px] px-1.5 text-[11px] border border-gray-300 rounded"
                                  placeholder="0"
                                />
                              </div>
                            </div>
                            <div>
                              <label className="text-[10px] font-semibold text-black block mb-0.5">Nơi sinh:</label>
                              <Combobox
                                options={provinceOptions}
                                value={formData.nV_NOISINH || ''}
                                onValueChange={(v) => setFormData({ ...formData, nV_NOISINH: v })}
                                placeholder="Chọn nơi sinh"
                                compact
                                inDialog
                              />
                            </div>
                            <div>
                              <label className="text-[10px] font-semibold text-black block mb-0.5">Quốc tịch:</label>
                              <Combobox
                                options={stateOptions}
                                value={formData.qT_MA || ''}
                                onValueChange={(v) => setFormData({ ...formData, qT_MA: v })}
                                placeholder="Chọn quốc tịch"
                                compact
                                inDialog
                              />
                            </div>
                          </div>
                        </div>

                        <div className="border border-gray-200 rounded p-2 bg-gray-50/30">
                          <h3 className="text-[11px] font-bold mb-1 text-blue-700">Giấy tờ tùy thân</h3>
                          <div className="grid grid-cols-4 gap-x-2 gap-y-1">
                            <InputField label="CMND" value={formData.nV_CMND} onChange={(v) => setFormData({ ...formData, nV_CMND: v })} />
                            <InputField label="CCCD" value={formData.cccd} onChange={(v) => setFormData({ ...formData, cccd: v })} />
                            <InputField label="Định danh" value={formData.nV_DINHDANH} onChange={(v) => setFormData({ ...formData, nV_DINHDANH: v })} />
                            <InputField label="Ngày cấp" value={formatDateForInput(formData.nV_NGAYCAP)} onChange={(v) => setFormData({ ...formData, nV_NGAYCAP: v })} type="date" />
                            <div className="col-span-4">
                              <label className="text-[10px] font-semibold text-black block mb-0.5">Nơi cấp:</label>
                              <Combobox
                                options={provinceOptions}
                                value={formData.nV_NOICAP || ''}
                                onValueChange={(v) => setFormData({ ...formData, nV_NOICAP: v })}
                                placeholder="Chọn nơi cấp"
                                compact
                                inDialog
                              />
                            </div>
                          </div>
                        </div>

                        <div className="border border-gray-200 rounded p-2 bg-gray-50/30 flex-1">
                          <h3 className="text-[11px] font-bold mb-1 text-blue-700">Thông tin khác</h3>
                          <div className="grid grid-cols-4 gap-x-2 gap-y-1 items-start">
                            <div>
                              <label className="text-[10px] font-semibold text-black block mb-0.5">Học vấn:</label>
                              <Combobox
                                options={educationOptions}
                                value={formData.hV_MA || ''}
                                onValueChange={(v) => setFormData({ ...formData, hV_MA: v })}
                                placeholder="Chọn học vấn"
                                compact
                                inDialog
                              />
                            </div>
                            <div>
                              <label className="text-[10px] font-semibold text-black block mb-0.5">Chuyên môn:</label>
                              <Combobox
                                options={qualificationOptions}
                                value={formData.cM_MA || ''}
                                onValueChange={(v) => setFormData({ ...formData, cM_MA: v })}
                                placeholder="Chọn chuyên môn"
                                compact
                                inDialog
                              />
                            </div>
                            <div>
                              <label className="text-[10px] font-semibold text-black block mb-0.5">Ngoại ngữ:</label>
                              <Combobox
                                options={foreignLanguageOptions}
                                value={formData.nN_MA || ''}
                                onValueChange={(v) => setFormData({ ...formData, nN_MA: v })}
                                placeholder="Chọn ngoại ngữ"
                                compact
                                inDialog
                              />
                            </div>
                            <div>
                              <label className="text-[10px] font-semibold text-black block mb-0.5">Tin học:</label>
                              <Combobox
                                options={computerSkillOptions}
                                value={formData.tH_MA || ''}
                                onValueChange={(v) => setFormData({ ...formData, tH_MA: v })}
                                placeholder="Chọn tin học"
                                compact
                                inDialog
                              />
                            </div>
                            <div>
                              <label className="text-[10px] font-semibold text-black block mb-0.5">Dân tộc:</label>
                              <Combobox
                                options={nationOptions}
                                value={formData.dT_MA || ''}
                                onValueChange={(v) => setFormData({ ...formData, dT_MA: v })}
                                placeholder="Chọn dân tộc"
                                compact
                                inDialog
                              />
                            </div>
                            <div>
                              <label className="text-[10px] font-semibold text-black block mb-0.5">Tôn giáo:</label>
                              <Combobox
                                options={religionOptions}
                                value={formData.tG_MA || ''}
                                onValueChange={(v) => setFormData({ ...formData, tG_MA: v })}
                                placeholder="Chọn tôn giáo"
                                compact
                                inDialog
                              />
                            </div>
                            <div className="col-span-2">
                              <label className="text-[10px] font-semibold text-black block mb-0.5">Nơi KCB:</label>
                              <Combobox
                                options={medicalPlaceOptions}
                                value={formData.health_Examination_Place_ID || ''}
                                onValueChange={(v) => setFormData({ ...formData, health_Examination_Place_ID: v })}
                                placeholder="Chọn nơi KCB"
                                compact
                                inDialog
                              />
                            </div>
                            <InputField label="ĐT di động" value={formData.nV_DTDIDONG} onChange={(v) => setFormData({ ...formData, nV_DTDIDONG: v })} />
                            <InputField label="ĐT nhà riêng" value={formData.nV_DTNHARIENG} onChange={(v) => setFormData({ ...formData, nV_DTNHARIENG: v })} />
                            <div className="col-span-2">
                              <label className="text-[10px] font-semibold text-black block mb-0.5">Loại điện thoại:</label>
                              <Combobox
                                options={[{ value: 'IPHONE', label: 'IPHONE' }, { value: 'ANDROID', label: 'ANDROID' }, { value: 'KHÁC', label: 'KHÁC' }]}
                                value={formData.loaidienthoai_MA || ''}
                                onValueChange={(v) => setFormData({ ...formData, loaidienthoai_MA: v })}
                                placeholder="Chọn loại điện thoại"
                                compact
                                inDialog
                              />
                            </div>
                            <div>
                              <label className="text-[10px] font-semibold text-black block mb-0.5">Khuyết tật:</label>
                              <Combobox
                                options={[{ value: 'true', label: 'Có' }, { value: 'false', label: 'Không' }]}
                                value={(formData as any).khuyetTat ? 'true' : 'false'}
                                onValueChange={(v) => setFormData({ ...formData, khuyetTat: v === 'true' } as any)}
                                placeholder="Chọn"
                                compact
                                inDialog
                              />
                            </div>
                            <InputField label="Ngày khuyết tật" value={formatDateForInput((formData as any).ngayKhuyetTat)} onChange={(v) => setFormData({ ...formData, ngayKhuyetTat: v } as any)} type="date" />
                          </div>
                        </div>
                      </div>
                      <div className="space-y-1.5 flex flex-col">
                        <div className="border border-gray-200 rounded p-2 bg-gray-50/30">
                          <h3 className="text-[11px] font-bold mb-1 text-blue-700">Địa chỉ & Liên hệ</h3>
                          <div className="grid grid-cols-6 gap-x-2 gap-y-1">
                            <div className="col-span-6">
                              <InputField label="Quê quán (Cũ)" value={formData.nV_DIACHI} onChange={(v) => setFormData({ ...formData, nV_DIACHI: v })} disabled />
                            </div>
                            <div className="col-span-6">
                              <InputField label="Thường trú (Cũ)" value={formData.nV_THUONGTRU} onChange={(v) => setFormData({ ...formData, nV_THUONGTRU: v })} disabled />
                            </div>
                            <div className="col-span-6">
                              <InputField label="Số nhà TT" value={addressData.soNhaTT} onChange={(v) => setAddressData({ ...addressData, soNhaTT: v })} disabled={isAfterJuly2025} />
                            </div>
                            <div className="col-span-2">
                              <label className="text-[10px] font-semibold text-black block mb-0.5">Tỉnh TT:</label>
                              {isAfterJuly2025 ? (
                                <input
                                  type="text"
                                  value={provinces.find(p => p.province_ID === formData.provinces_ID)?.province_Name || ''}
                                  disabled
                                  className="w-full px-2 py-0.5 border border-gray-300 rounded text-[11px] leading-tight h-[27px] bg-gray-100 cursor-not-allowed"
                                />
                              ) : (
                                <Combobox
                                  options={provinceOptions}
                                  value={formData.provinces_ID || ''}
                                  onValueChange={(v) => setFormData({ ...formData, provinces_ID: v, district_ID: '', ward_ID: '' })}
                                  placeholder="Chọn tỉnh"
                                  compact
                                  inDialog
                                />
                              )}
                            </div>
                            <div className="col-span-2">
                              <label className="text-[10px] font-semibold text-black block mb-0.5">Huyện TT:</label>
                              {isAfterJuly2025 ? (
                                <input
                                  type="text"
                                  value={districts.find(d => d.district_ID === formData.district_ID)?.district_Name || ''}
                                  disabled
                                  className="w-full px-2 py-0.5 border border-gray-300 rounded text-[11px] leading-tight h-[27px] bg-gray-100 cursor-not-allowed"
                                />
                              ) : (
                                <Combobox
                                  options={districtOptions}
                                  value={formData.district_ID || ''}
                                  onValueChange={(v) => setFormData({ ...formData, district_ID: v, ward_ID: '' })}
                                  placeholder="Chọn huyện"
                                  compact
                                  inDialog
                                />
                              )}
                            </div>
                            <div className="col-span-2">
                              <label className="text-[10px] font-semibold text-black block mb-0.5">Xã TT:</label>
                              {isAfterJuly2025 ? (
                                <input
                                  type="text"
                                  value={wards.find(w => w.ward_ID === formData.ward_ID)?.ward_Name || ''}
                                  disabled
                                  className="w-full px-2 py-0.5 border border-gray-300 rounded text-[11px] leading-tight h-[27px] bg-gray-100 cursor-not-allowed"
                                />
                              ) : (
                                <Combobox
                                  options={wardOptions}
                                  value={formData.ward_ID || ''}
                                  onValueChange={(v) => setFormData({ ...formData, ward_ID: v })}
                                  placeholder="Chọn xã"
                                  compact
                                  inDialog
                                />
                              )}
                            </div>
                            <div className="col-span-2">
                              <label className="text-[10px] font-semibold text-black block mb-0.5">Tỉnh QQ:</label>
                              {isAfterJuly2025 ? (
                                <input
                                  type="text"
                                  value={provinces.find(p => p.province_ID === formData.provinces_ID_QQ)?.province_Name || ''}
                                  disabled
                                  className="w-full px-2 py-0.5 border border-gray-300 rounded text-[11px] leading-tight h-[27px] bg-gray-100 cursor-not-allowed"
                                />
                              ) : (
                                <Combobox
                                  options={provinceOptions}
                                  value={formData.provinces_ID_QQ || ''}
                                  onValueChange={(v) => setFormData({ ...formData, provinces_ID_QQ: v, district_ID_QQ: '', ward_ID_QQ: '' })}
                                  placeholder="Chọn tỉnh"
                                  compact
                                  inDialog
                                />
                              )}
                            </div>
                            <div className="col-span-2">
                              <label className="text-[10px] font-semibold text-black block mb-0.5">Huyện QQ:</label>
                              {isAfterJuly2025 ? (
                                <input
                                  type="text"
                                  value={districtsQQ.find(d => d.district_ID === formData.district_ID_QQ)?.district_Name || ''}
                                  disabled
                                  className="w-full px-2 py-0.5 border border-gray-300 rounded text-[11px] leading-tight h-[27px] bg-gray-100 cursor-not-allowed"
                                />
                              ) : (
                                <Combobox
                                  options={districtQQOptions}
                                  value={formData.district_ID_QQ || ''}
                                  onValueChange={(v) => setFormData({ ...formData, district_ID_QQ: v, ward_ID_QQ: '' })}
                                  placeholder="Chọn huyện"
                                  compact
                                  inDialog
                                />
                              )}
                            </div>
                            <div className="col-span-2">
                              <label className="text-[10px] font-semibold text-black block mb-0.5">Xã QQ:</label>
                              {isAfterJuly2025 ? (
                                <input
                                  type="text"
                                  value={wardsQQ.find(w => w.ward_ID === formData.ward_ID_QQ)?.ward_Name || ''}
                                  disabled
                                  className="w-full px-2 py-0.5 border border-gray-300 rounded text-[11px] leading-tight h-[27px] bg-gray-100 cursor-not-allowed"
                                />
                              ) : (
                                <Combobox
                                  options={wardQQOptions}
                                  value={formData.ward_ID_QQ || ''}
                                  onValueChange={(v) => setFormData({ ...formData, ward_ID_QQ: v })}
                                  placeholder="Chọn xã"
                                  compact
                                  inDialog
                                />
                              )}
                            </div>
                            {isAfterJuly2025 && (
                              <>
                                <div className="col-span-6 border-t border-gray-300 pt-1 mt-1">
                                  <p className="text-[10px] font-semibold text-green-700">Định dạng mới (Tỉnh - Xã)</p>
                                </div>
                                <div className="col-span-6">
                                  <InputField label="Số nhà TT (Mới)" value={(newFormatData as any).soNhaTT_New || ''} onChange={(v) => setNewFormatData({ ...newFormatData, soNhaTT_New: v } as any)} />
                                </div>
                                <div className="col-span-3">
                                  <label className="text-[10px] font-semibold text-black block mb-0.5">Tỉnh TT (Mới):</label>
                                  <Combobox
                                    options={provinceNewOptions}
                                    value={newFormatData.tinhTT_New}
                                    onValueChange={(v) => setNewFormatData({ ...newFormatData, tinhTT_New: v, xaTT_New: '' })}
                                    placeholder="Chọn tỉnh"
                                    compact
                                    inDialog
                                  />
                                </div>
                                <div className="col-span-3">
                                  <label className="text-[10px] font-semibold text-black block mb-0.5">Xã TT (Mới):</label>
                                  <Combobox
                                    options={wardTT_NewOptions}
                                    value={newFormatData.xaTT_New}
                                    onValueChange={(v) => setNewFormatData({ ...newFormatData, xaTT_New: v })}
                                    placeholder="Chọn xã"
                                    compact
                                    inDialog
                                  />
                                </div>
                                <div className="col-span-3">
                                  <label className="text-[10px] font-semibold text-black block mb-0.5">Tỉnh QQ (Mới):</label>
                                  <Combobox
                                    options={provinceNewOptions}
                                    value={newFormatData.tinhQQ_New}
                                    onValueChange={(v) => setNewFormatData({ ...newFormatData, tinhQQ_New: v, xaQQ_New: '' })}
                                    placeholder="Chọn tỉnh"
                                    compact
                                    inDialog
                                  />
                                </div>
                                <div className="col-span-3">
                                  <label className="text-[10px] font-semibold text-black block mb-0.5">Xã QQ (Mới):</label>
                                  <Combobox
                                    options={wardQQ_NewOptions}
                                    value={newFormatData.xaQQ_New}
                                    onValueChange={(v) => setNewFormatData({ ...newFormatData, xaQQ_New: v })}
                                    placeholder="Chọn xã"
                                    compact
                                    inDialog
                                  />
                                </div>
                                <div className="col-span-6">
                                  <InputField label="Địa chỉ thường trú mới" value={formData.thuongtrU_MOI} onChange={(v) => setFormData({ ...formData, thuongtrU_MOI: v })} disabled />
                                </div>
                                <div className="col-span-6">
                                  <InputField label="Địa chỉ quê quán mới" value={formData.quequaN_MOI} onChange={(v) => setFormData({ ...formData, quequaN_MOI: v })} disabled />
                                </div>
                              </>
                            )}
                            {!isAfterJuly2025 && (
                              <>
                                <div className="col-span-6 border-t border-gray-300 pt-1 mt-1">
                                  <p className="text-[10px] font-semibold text-blue-700">Định dạng mới (Tỉnh - Xã) - Tùy chọn</p>
                                </div>
                                <div className="col-span-6">
                                  <InputField label="Số nhà TT (Mới)" value={(newFormatData as any).soNhaTT_New || ''} onChange={(v) => setNewFormatData({ ...newFormatData, soNhaTT_New: v } as any)} />
                                </div>
                                <div className="col-span-3">
                                  <label className="text-[10px] font-semibold text-black block mb-0.5">Tỉnh TT (Mới):</label>
                                  <Combobox
                                    options={provinceNewOptions}
                                    value={newFormatData.tinhTT_New}
                                    onValueChange={(v) => setNewFormatData({ ...newFormatData, tinhTT_New: v, xaTT_New: '' })}
                                    placeholder="Chọn tỉnh"
                                    compact
                                    inDialog
                                  />
                                </div>
                                <div className="col-span-3">
                                  <label className="text-[10px] font-semibold text-black block mb-0.5">Xã TT (Mới):</label>
                                  <Combobox
                                    options={wardTT_NewOptions}
                                    value={newFormatData.xaTT_New}
                                    onValueChange={(v) => setNewFormatData({ ...newFormatData, xaTT_New: v })}
                                    placeholder="Chọn xã"
                                    compact
                                    inDialog
                                  />
                                </div>
                                <div className="col-span-3">
                                  <label className="text-[10px] font-semibold text-black block mb-0.5">Tỉnh QQ (Mới):</label>
                                  <Combobox
                                    options={provinceNewOptions}
                                    value={newFormatData.tinhQQ_New}
                                    onValueChange={(v) => setNewFormatData({ ...newFormatData, tinhQQ_New: v, xaQQ_New: '' })}
                                    placeholder="Chọn tỉnh"
                                    compact
                                    inDialog
                                  />
                                </div>
                                <div className="col-span-3">
                                  <label className="text-[10px] font-semibold text-black block mb-0.5">Xã QQ (Mới):</label>
                                  <Combobox
                                    options={wardQQ_NewOptions}
                                    value={newFormatData.xaQQ_New}
                                    onValueChange={(v) => setNewFormatData({ ...newFormatData, xaQQ_New: v })}
                                    placeholder="Chọn xã"
                                    compact
                                    inDialog
                                  />
                                </div>
                                <div className="col-span-6">
                                  <InputField label="Địa chỉ thường trú mới" value={formData.thuongtrU_MOI} onChange={(v) => setFormData({ ...formData, thuongtrU_MOI: v })} disabled />
                                </div>
                                <div className="col-span-6">
                                  <InputField label="Địa chỉ quê quán mới" value={formData.quequaN_MOI} onChange={(v) => setFormData({ ...formData, quequaN_MOI: v })} disabled />
                                </div>
                              </>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  </TabsContent>

                  <TabsContent value="contract" className="mt-1.5 flex-1 overflow-y-auto pr-2">
                    <div className="space-y-1.5">
                      <div className="border border-gray-200 rounded p-2 bg-gray-50/30">
                        <h3 className="text-[11px] font-bold mb-1 text-blue-700">Thông tin hợp đồng</h3>
                        <div className="grid grid-cols-4 gap-x-2 gap-y-1">
                          <InputField label="Ngày KHĐ" value={formatDateForInput(formData.nV_NGAYKHD)} onChange={(v) => setFormData({ ...formData, nV_NGAYKHD: v })} type="date" disabled />
                          <InputField label="Lương CB" value={formData.hD_LUONGCB} onChange={(v) => setFormData({ ...formData, hD_LUONGCB: Number(v) })} type="number" disabled />
                          <InputField label="Loại HĐ" value={formData.contract_Name} onChange={(v) => setFormData({ ...formData, contract_Name: v })} span={2} disabled />
                          <InputField label="Đã ký HĐLĐ" value={formData.nV_DAKYHDLD ? 'Có' : 'Không'} onChange={() => { }} span={2} disabled />
                          <InputField label="Số lần bổ sung" value={(formData as any).bshs} onChange={(v) => setFormData({ ...formData, bshs: v } as any)} type="number" span={2} />
                          <div className="col-span-4">
                            <label className="text-[10px] font-semibold text-black block mb-0.5">Nội dung bổ sung:</label>
                            <textarea
                              value={(formData as any).noidungbs || ''}
                              onChange={(e) => setFormData({ ...formData, noidungbs: e.target.value } as any)}
                              className="w-full px-2 py-1 border border-gray-300 rounded text-[11px] leading-tight resize-none"
                              rows={4}
                            />
                          </div>
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-x-4">
                        <div className="border border-gray-200 rounded p-2 bg-gray-50/30">
                          <h3 className="text-[11px] font-bold mb-1 text-blue-700">Thôi việc</h3>
                          <div className="grid grid-cols-2 gap-x-2 gap-y-1">
                            <InputField label="Thôi việc" value={formData.nV_THOIVIEC ? 'Có' : 'Không'} onChange={() => { }} disabled />
                            <InputField label="Ngày thôi việc" value={formatDateForInput(formData.nV_NGAYTV)} onChange={(v) => setFormData({ ...formData, nV_NGAYTV: v })} type="date" disabled />
                            <InputField label="Loại thôi việc" value={formData.ltV_MA} onChange={(v) => setFormData({ ...formData, ltV_MA: v })} disabled />
                            <InputField label="Lý do" value={formData.reason} onChange={(v) => setFormData({ ...formData, reason: v })} disabled />
                          </div>
                        </div>

                        <div className="border border-gray-200 rounded p-2 bg-gray-50/30">
                          <h3 className="text-[11px] font-bold mb-1 text-blue-700">Tổ chức</h3>
                          <div className="grid grid-cols-2 gap-x-2 gap-y-1">
                            <InputField label="Nơi công tác" value={formData.noicongtac} onChange={(v) => setFormData({ ...formData, noicongtac: v })} span={2} disabled />
                            <InputField label="Công đoàn" value={formData.nV_CONGDOAN ? 'Có' : 'Không'} onChange={() => { }} disabled />
                            <InputField label="Ngày vào CĐ" value={formatDateForInput(formData.nV_NGAYVAOCD)} onChange={(v) => setFormData({ ...formData, nV_NGAYVAOCD: v })} type="date" disabled />
                            <div>
                              <label className="text-[10px] font-semibold text-black block mb-0.5">Đảng viên:</label>
                              <Combobox
                                options={[{ value: 'true', label: 'Có' }, { value: 'false', label: 'Không' }]}
                                value={formData.dangvien ? 'true' : 'false'}
                                onValueChange={(v) => setFormData({ ...formData, dangvien: v === 'true' })}
                                placeholder="Chọn"
                                compact
                                inDialog
                              />
                            </div>
                            <InputField label="Ngày vào Đảng" value={formatDateForInput(formData.ngayvaodang)} onChange={(v) => setFormData({ ...formData, ngayvaodang: v })} type="date" />
                            <div className="col-span-2">
                              <label className="text-[10px] font-semibold text-black block mb-0.5">BCH liên hiệp TNVN:</label>
                              <div className="flex gap-3 h-[27px] items-center">
                                <label className="flex items-center gap-1 cursor-pointer">
                                  <input
                                    type="checkbox"
                                    checked={formData.tnvn === 'true'}
                                    onChange={(e) => setFormData({ ...formData, tnvn: e.target.checked ? 'true' : 'false' })}
                                    className="w-3 h-3 outline-none focus:outline-none focus:ring-0 focus:ring-offset-0"
                                  />
                                  <span className="text-[11px]">Có</span>
                                </label>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </TabsContent>

                </Tabs>
              </div>
            </div>
          </div>

          <DialogFooter className="flex justify-end gap-2 px-3 py-2.5 bg-gray-50 border-t items-center mt-0">
            {formData.nV_THOIVIEC || formData.khu === 'A' ? (
              <div className="flex items-center justify-between w-full">
                <div className="flex items-center gap-2 text-xs text-red-600">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" /></svg>
                  <span>{formData.nV_THOIVIEC ? 'Nhân viên đã thôi việc, không thể chỉnh sửa thông tin' : 'Nhân viên khu A, không thể chỉnh sửa thông tin'}</span>
                </div>
                <Button variant="outline" size="sm" onClick={() => onOpenChange(false)} className="!h-7 !text-xs">Đóng</Button>
              </div>
            ) : (
              <div className="flex gap-2">
                <Button variant="ghost" size="sm" onClick={() => onOpenChange(false)} className="h-7 px-3 text-xs">Hủy</Button>
                <Button size="sm" onClick={handleSubmit} disabled={!hasChanges} className="!bg-blue-600 hover:!bg-blue-700 !text-white h-7 px-3 text-xs disabled:opacity-50 disabled:cursor-not-allowed">Lưu</Button>
              </div>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={showConfirmDialog} onOpenChange={setShowConfirmDialog}>
        <DialogContent className="max-w-xs p-4" onInteractOutside={(e) => e.preventDefault()} aria-describedby={undefined}>
          <div className="flex items-start gap-2">
            <svg className={`w-5 h-5 flex-shrink-0 mt-0.5 ${confirmType === 'blacklist' ? 'text-red-600' : 'text-yellow-600'}`} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" /></svg>
            <div className="flex-1">
              <p className="text-xs text-gray-700">{confirmMessage}</p>
              <div className="flex gap-2 mt-3">
                <Button variant="outline" size="sm" onClick={() => setShowConfirmDialog(false)} className="!h-6 !text-xs flex-1">Hủy</Button>
                <Button size="sm" onClick={() => { setShowConfirmDialog(false); performSave(); }} className={`!text-white !h-6 !text-xs flex-1 ${confirmType === 'blacklist' ? '!bg-red-600 hover:!bg-red-700' : '!bg-yellow-600 hover:!bg-yellow-700'}`}>Lưu</Button>
              </div>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </>
  )
}
