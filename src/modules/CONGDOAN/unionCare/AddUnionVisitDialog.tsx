import { useState, useEffect } from 'react'
import { useMutation, useQuery } from '@tanstack/react-query'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter, VisuallyHidden } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { toast } from '@/components/ui/use-toast'
import { createUnionVisitApi, getEmployeesApi, getPersonDetailApi, getUnionMemberDetailApi, updateUnionVisitApi, type CreateUnionVisitPayload, type Employee, type PersonDetail, type UnionVisitData } from './api'
import { useLanguage } from '@/shared/i18n/useLanguage'

interface AddUnionVisitDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onSuccess: (data?: any) => void
  editingData?: UnionVisitData | null
}

export default function AddUnionVisitDialog({ open, onOpenChange, onSuccess, editingData }: AddUnionVisitDialogProps) {
  const { t } = useLanguage()
  const [personSerialKey, setPersonSerialKey] = useState('')
  const [personID, setPersonID] = useState('')
  const [personName, setPersonName] = useState('')
  const [department, setDepartment] = useState('')
  const [dateVisit, setDateVisit] = useState('')
  const [ttcD_ID, setTtcD_ID] = useState('')
  const [ttcD_Name, setTtcD_Name] = useState('')
  const [ttcD_Department, setTtcD_Department] = useState('')
  const [moneyMarried, setMoneyMarried] = useState('0')
  const [moneyPregnancy1, setMoneyPregnancy1] = useState('0')
  const [moneyPregnancy2, setMoneyPregnancy2] = useState('0')
  const [moneySocialInsurance, setMoneySocialInsurance] = useState('0')
  const [moneyMiscarriage, setMoneyMiscarriage] = useState('0')
  const [moneyHospitalStay, setMoneyHospitalStay] = useState('0')
  const [moneySurgery, setMoneySurgery] = useState('0')
  const [moneyKHHGD, setMoneyKHHGD] = useState('0')
  const [moneyFuneral, setMoneyFuneral] = useState('0')
  const [moneyDifficult, setMoneyDifficult] = useState('0')
  const [searchEmployee, setSearchEmployee] = useState('')
  const [searchTTCD, setSearchTTCD] = useState('')

  const { data: personDetail, refetch: refetchPersonDetail } = useQuery({
    queryKey: ['personDetail', personID],
    queryFn: async () => {
      if (!personID) return null
      try {
        const response = await getUnionMemberDetailApi(personID)
        return response.data.data
      } catch (error: any) {
        if (error.response?.status === 404) {
          toast({
            title: t.union.common.error,
            description: t.union.care.notFound,
            variant: 'destructive',
          })
          setPersonID('')
          setPersonSerialKey('')
          setSearchEmployee('')
        }
        throw error
      }
    },
    enabled: !!personID && !editingData,
  })

  const { data: ttcdDetail, refetch: refetchTTCDDetail } = useQuery({
    queryKey: ['ttcdDetail', ttcD_ID],
    queryFn: async () => {
      if (!ttcD_ID) return null
      const response = await getUnionMemberDetailApi(ttcD_ID)
      return response.data.data
    },
    enabled: false,
  })

  useEffect(() => {
    if (ttcdDetail) {
      const positionUpper = ttcdDetail.position_Union?.toUpperCase() || ''
      if (positionUpper !== 'TỔ TRƯỞNG') {
        toast({
          title: t.union.common.error,
          description: t.union.care.leaderOnly,
          variant: 'destructive',
        })
        setTtcD_ID('')
        setSearchTTCD('')
        return
      }
      setTtcD_Name(ttcdDetail.person_Name || '')
      setTtcD_Department(ttcdDetail.department_Current || '')
    }
  }, [ttcdDetail, t])

  useEffect(() => {
    if (personDetail) {
      setPersonName(personDetail.person_Name || '')
      setDepartment(personDetail.department_Current || '')
    }
  }, [personDetail])

  useEffect(() => {
    if (editingData && open) {
      setPersonSerialKey(editingData.person_Serial_Key || '')
      setSearchEmployee(editingData.person_ID || '')
      setPersonID(editingData.person_ID || '')
      setPersonName(editingData.person_Name || '')
      setDepartment(editingData.department_Current || '')
      setDateVisit(editingData.date_Visit?.split('T')[0] || '')
      setTtcD_ID(editingData.leaderEmployeeId || '')
      setSearchTTCD(editingData.leaderEmployeeId || '')
      setTtcD_Name(editingData.leaderFullName || '')
      setTtcD_Department(editingData.leaderDepartment || '')
      setMoneyMarried(String(editingData.money_Married || 0))
      setMoneyPregnancy1(String(editingData.money_Pregnancy_1 || 0))
      setMoneyPregnancy2(String(editingData.money_Pregnancy_2 || 0))
      setMoneySocialInsurance(String(editingData.money_Social_Insurance || 0))
      setMoneyMiscarriage(String(editingData.money_Miscarriage || 0))
      setMoneyHospitalStay(String(editingData.money_Hospital_Stay || 0))
      setMoneySurgery(String(editingData.money_Surgery || 0))
      setMoneyKHHGD(String(editingData.money_KHHGD || 0))
      setMoneyFuneral(String(editingData.money_Funeral || 0))
      setMoneyDifficult(String(editingData.money_Difficult || 0))
    } else if (!open) {
      resetForm()
    }
  }, [editingData, open])

  useEffect(() => {
    if (ttcD_ID && !editingData) {
      refetchTTCDDetail()
    }
  }, [ttcD_ID, refetchTTCDDetail, editingData])

  useEffect(() => {
    if (!searchEmployee && !editingData) {
      setPersonName('')
      setDepartment('')
      setPersonID('')
      setPersonSerialKey('')
    }
  }, [searchEmployee, editingData])

  useEffect(() => {
    if (!searchTTCD && !editingData) {
      setTtcD_Name('')
      setTtcD_Department('')
      setTtcD_ID('')
    }
  }, [searchTTCD, editingData])

  const [initialDataState, setInitialDataState] = useState<any>(null)

  const getCurrentFormData = () => ({
    person_ID: personID,
    person_Name: personName,
    department_Current: department,
    date_Visit: dateVisit,
    leaderEmployeeId: ttcD_ID,
    leaderFullName: ttcD_Name,
    leaderDepartment: ttcD_Department,
    money_Married: Number(moneyMarried),
    money_Pregnancy_1: Number(moneyPregnancy1),
    money_Pregnancy_2: Number(moneyPregnancy2),
    money_Social_Insurance: Number(moneySocialInsurance),
    money_Miscarriage: Number(moneyMiscarriage),
    money_Hospital_Stay: Number(moneyHospitalStay),
    money_Surgery: Number(moneySurgery),
    money_KHHGD: Number(moneyKHHGD),
    money_Funeral: Number(moneyFuneral),
    money_Difficult: Number(moneyDifficult),
  })

  // Update initial data when opening dialog or loading edit data
  useEffect(() => {
    if (open) {
      if (editingData) {
        setInitialDataState({
          person_ID: editingData.person_ID || '',
          person_Name: editingData.person_Name || '',
          department_Current: editingData.department_Current || '',
          date_Visit: editingData.date_Visit?.split('T')[0] || '',
          leaderEmployeeId: editingData.leaderEmployeeId || '',
          leaderFullName: editingData.leaderFullName || '',
          leaderDepartment: editingData.leaderDepartment || '',
          money_Married: editingData.money_Married || 0,
          money_Pregnancy_1: editingData.money_Pregnancy_1 || 0,
          money_Pregnancy_2: editingData.money_Pregnancy_2 || 0,
          money_Social_Insurance: editingData.money_Social_Insurance || 0,
          money_Miscarriage: editingData.money_Miscarriage || 0,
          money_Hospital_Stay: editingData.money_Hospital_Stay || 0,
          money_Surgery: editingData.money_Surgery || 0,
          money_KHHGD: editingData.money_KHHGD || 0,
          money_Funeral: editingData.money_Funeral || 0,
          money_Difficult: editingData.money_Difficult || 0,
        })
      } else {
        // For new add, we track changes against empty/default form
        // But the user might fill in data which counts as changes.
        // We can just rely on the fact that if it's NOT editing, we always allow save (validation handled elsewhere)
        // OR we can set initial defaults.
        setInitialDataState(null)
      }
    }
  }, [open, editingData])

  const hasChanges = (() => {
    if (!editingData) return true // Always allow save for new entries (validation handles empty fields)
    if (!initialDataState) return false
    const current = getCurrentFormData()

    // Compare essential fields
    return JSON.stringify(current) !== JSON.stringify(initialDataState)
  })()

  const createMutation = useMutation({
    mutationFn: async () => {
      const payload: CreateUnionVisitPayload = {
        personSerialKey: personID,
        dateVisit: new Date(dateVisit).toISOString(),
        ttcD_ID,
        money_Married: Number(moneyMarried),
        money_Pregnancy_1: Number(moneyPregnancy1),
        money_Pregnancy_2: Number(moneyPregnancy2),
        money_Social_Insurance: Number(moneySocialInsurance),
        money_Miscarriage: Number(moneyMiscarriage),
        money_Hospital_Stay: Number(moneyHospitalStay),
        money_Surgery: Number(moneySurgery),
        money_KHHGD: Number(moneyKHHGD),
        money_Funeral: Number(moneyFuneral),
        money_Difficult: Number(moneyDifficult),
      }
      if (editingData) {
        return updateUnionVisitApi(personID, payload)
      }
      return createUnionVisitApi(payload)
    },
    onSuccess: (response) => {
      toast({
        title: t.union.common.success,
        description: editingData ? t.union.dialog.editSuccess : t.union.dialog.addSuccess,
        variant: 'success',
      })

      const currentForm = getCurrentFormData()

      // Calculate total for display
      const total =
        currentForm.money_Married +
        currentForm.money_Pregnancy_1 +
        currentForm.money_Pregnancy_2 +
        currentForm.money_Social_Insurance +
        currentForm.money_Miscarriage +
        currentForm.money_Hospital_Stay +
        currentForm.money_Surgery +
        currentForm.money_KHHGD +
        currentForm.money_Funeral +
        currentForm.money_Difficult

      const resultData: any = {
        ...editingData, // Keep existing fields if any
        ...currentForm, // Overwrite with new form data
        tongcong: total,
        // Ensure other fields are present if needed for display
        person_Serial_Key: personID,
        // Fields not in form but potentially in editingData are preserved by spread
      }

      resetForm()
      onOpenChange(false)
      onSuccess(resultData) // Pass resultData instead of nothing
    },
    onError: () => {
      toast({
        title: t.union.common.error,
        description: editingData ? t.union.dialog.editFailed : t.union.dialog.addFailed,
        variant: 'destructive',
      })
    },
  })

  const resetForm = () => {
    setPersonSerialKey('')
    setPersonID('')
    setPersonName('')
    setDepartment('')
    setDateVisit('')
    setTtcD_ID('')
    setTtcD_Name('')
    setTtcD_Department('')
    setMoneyMarried('0')
    setMoneyPregnancy1('0')
    setMoneyPregnancy2('0')
    setMoneySocialInsurance('0')
    setMoneyMiscarriage('0')
    setMoneyHospitalStay('0')
    setMoneySurgery('0')
    setMoneyKHHGD('0')
    setMoneyFuneral('0')
    setMoneyDifficult('0')
    setSearchEmployee('')
    setSearchTTCD('')
  }

  const handleSubmit = () => {
    if (!personID) {
      toast({
        title: t.union.common.error,
        description: t.union.care.selectMember,
        variant: 'destructive',
      })
      return
    }

    // Safety check, though button should be disabled
    if (editingData && !hasChanges) return

    createMutation.mutate()
  }

  const handleCancel = () => {
    resetForm()
    onOpenChange(false)
  }

  return (
    <Dialog open={open} onOpenChange={(newOpen) => {
      if (!newOpen) {
        handleCancel()
      }
    }}>
      <DialogContent className="max-w-[40vw] max-h-[75vh] p-0 flex flex-col gap-0 border-0 shadow-lg rounded-lg overflow-hidden">
        <VisuallyHidden><DialogTitle>{editingData ? t.union.dialog.editTitle : t.union.dialog.addTitle}</DialogTitle></VisuallyHidden>
        <DialogDescription className="hidden" />

        {/* Header - Compact */}
        <div className="flex items-center justify-between px-4 py-2.5 bg-red-600">
          <span className="text-sm font-medium text-white">{editingData ? t.union.dialog.editTitle : t.union.dialog.addTitle}</span>
          <button onClick={handleCancel} className="text-white/80 hover:text-white text-lg leading-none">&times;</button>
        </div>

        <div className="flex-1 overflow-y-auto p-2">
          <div className="space-y-1.5">
            {/* Thông tin cơ bản */}
            <div className="border border-gray-200 rounded p-2 bg-gray-50/30">
              <h3 className="text-[11px] font-bold mb-1 text-red-700">{t.union.care.basicInfo}</h3>
              <div className="grid grid-cols-6 gap-x-2 gap-y-1">
                <div className="col-span-1">
                  <label className="text-[10px] font-semibold text-black block mb-0.5">{t.union.care.columns.personId.replace('\n工号', '')} <span className="text-red-500">*</span></label>
                  <input
                    type="text"
                    placeholder={t.union.care.enterCardNo}
                    value={searchEmployee}
                    onChange={(e) => setSearchEmployee(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' && searchEmployee) {
                        setPersonID(searchEmployee)
                        setPersonSerialKey(searchEmployee)
                        setTimeout(() => refetchPersonDetail(), 0)
                      }
                    }}
                    disabled={!!editingData}
                    className="w-full px-2 py-0.5 border border-gray-300 rounded text-[11px] leading-tight h-[27px] disabled:bg-gray-100 focus:outline-none focus:ring-1 focus:ring-red-200 focus:border-red-500"
                  />
                </div>
                <div className="col-span-2">
                  <label className="text-[10px] font-semibold text-black block mb-0.5">{t.union.care.columns.personName.replace('\n姓名', '')}</label>
                  <input
                    type="text"
                    value={personName}
                    disabled
                    className="w-full px-2 py-0.5 border border-gray-300 rounded text-[11px] leading-tight h-[27px] bg-gray-100"
                  />
                </div>
                <div className="col-span-3">
                  <label className="text-[10px] font-semibold text-black block mb-0.5">{t.union.care.columns.department.replace('\n单位', '')}</label>
                  <input
                    type="text"
                    value={department}
                    disabled
                    className="w-full px-2 py-0.5 border border-gray-300 rounded text-[11px] leading-tight h-[27px] bg-gray-100"
                  />
                </div>
                <div className="col-span-1">
                  <label className="text-[10px] font-semibold text-black block mb-0.5">TTCĐ ID <span className="text-red-500">*</span></label>
                  <input
                    type="text"
                    placeholder={t.union.care.enterCardNo}
                    value={searchTTCD}
                    onChange={(e) => setSearchTTCD(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' && searchTTCD) {
                        setTtcD_ID(searchTTCD)
                      }
                    }}
                    disabled={!!editingData}
                    className="w-full px-2 py-0.5 border border-gray-300 rounded text-[11px] leading-tight h-[27px] disabled:bg-gray-100 focus:outline-none focus:ring-1 focus:ring-red-200 focus:border-red-500"
                  />
                </div>
                <div className="col-span-2">
                  <label className="text-[10px] font-semibold text-black block mb-0.5">{t.union.care.columns.leaderName.replace('\n组长', '')}</label>
                  <input
                    type="text"
                    value={ttcD_Name}
                    disabled
                    className="w-full px-2 py-0.5 border border-gray-300 rounded text-[11px] leading-tight h-[27px] bg-gray-100"
                  />
                </div>
                <div className="col-span-3">
                  <label className="text-[10px] font-semibold text-black block mb-0.5">{t.union.care.columns.leaderDept.replace('\n组长单位', '')}</label>
                  <input
                    type="text"
                    value={ttcD_Department}
                    disabled
                    className="w-full px-2 py-0.5 border border-gray-300 rounded text-[11px] leading-tight h-[27px] bg-gray-100"
                  />
                </div>
                <div className="col-span-6">
                  <label className="text-[10px] font-semibold text-black block mb-0.5">{t.union.care.columns.dateVisit.replace('\n访问日', '')}</label>
                  <input
                    type="date"
                    value={dateVisit}
                    onChange={(e) => setDateVisit(e.target.value)}
                    className="w-full px-2 py-0.5 border border-gray-300 rounded text-[11px] leading-tight h-[27px] focus:outline-none focus:ring-1 focus:ring-red-200 focus:border-red-500"
                  />
                </div>
              </div>
            </div>

            {/* Hỗ trợ tài chính */}
            <div className="border border-gray-200 rounded p-2 bg-gray-50/30">
              <h3 className="text-[11px] font-bold mb-1 text-red-700">{t.union.care.financialSupport}</h3>
              <div className="grid grid-cols-5 gap-x-2 gap-y-1">
                <div key="married">
                  <label className="text-[10px] font-semibold text-black block mb-0.5">{t.union.care.columns.moneyMarried.replace('\n结婚金', '')}</label>
                  <input type="number" value={moneyMarried} onChange={(e) => setMoneyMarried(e.target.value)} className="w-full px-2 py-0.5 border border-gray-300 rounded text-[11px] h-[27px] focus:outline-none focus:ring-1 focus:ring-red-200 focus:border-red-500" />
                </div>
                <div key="pregnancy1">
                  <label className="text-[10px] font-semibold text-black block mb-0.5">{t.union.care.columns.moneyPregnancy1.replace('\n怀孕1', '')}</label>
                  <input type="number" value={moneyPregnancy1} onChange={(e) => setMoneyPregnancy1(e.target.value)} className="w-full px-2 py-0.5 border border-gray-300 rounded text-[11px] h-[27px] focus:outline-none focus:ring-1 focus:ring-red-200 focus:border-red-500" />
                </div>
                <div key="pregnancy2">
                  <label className="text-[10px] font-semibold text-black block mb-0.5">{t.union.care.columns.moneyPregnancy2.replace('\n怀孕2', '')}</label>
                  <input type="number" value={moneyPregnancy2} onChange={(e) => setMoneyPregnancy2(e.target.value)} className="w-full px-2 py-0.5 border border-gray-300 rounded text-[11px] h-[27px] focus:outline-none focus:ring-1 focus:ring-red-200 focus:border-red-500" />
                </div>
                <div key="insurance">
                  <label className="text-[10px] font-semibold text-black block mb-0.5">{t.union.care.columns.moneySocialIns.replace('\n社保', '')}</label>
                  <input type="number" value={moneySocialInsurance} onChange={(e) => setMoneySocialInsurance(e.target.value)} className="w-full px-2 py-0.5 border border-gray-300 rounded text-[11px] h-[27px] focus:outline-none focus:ring-1 focus:ring-red-200 focus:border-red-500" />
                </div>
                <div key="miscarriage">
                  <label className="text-[10px] font-semibold text-black block mb-0.5">{t.union.care.columns.moneyMiscarriage.replace('\n流产', '')}</label>
                  <input type="number" value={moneyMiscarriage} onChange={(e) => setMoneyMiscarriage(e.target.value)} className="w-full px-2 py-0.5 border border-gray-300 rounded text-[11px] h-[27px] focus:outline-none focus:ring-1 focus:ring-red-200 focus:border-red-500" />
                </div>
                <div key="hospital">
                  <label className="text-[10px] font-semibold text-black block mb-0.5">{t.union.care.columns.moneyHospital.replace('\n住院', '')}</label>
                  <input type="number" value={moneyHospitalStay} onChange={(e) => setMoneyHospitalStay(e.target.value)} className="w-full px-2 py-0.5 border border-gray-300 rounded text-[11px] h-[27px] focus:outline-none focus:ring-1 focus:ring-red-200 focus:border-red-500" />
                </div>
                <div key="surgery">
                  <label className="text-[10px] font-semibold text-black block mb-0.5">{t.union.care.columns.moneySurgery.replace('\n手术', '')}</label>
                  <input type="number" value={moneySurgery} onChange={(e) => setMoneySurgery(e.target.value)} className="w-full px-2 py-0.5 border border-gray-300 rounded text-[11px] h-[27px] focus:outline-none focus:ring-1 focus:ring-red-200 focus:border-red-500" />
                </div>
                <div key="khhgd">
                  <label className="text-[10px] font-semibold text-black block mb-0.5">{t.union.care.columns.moneyKHHGD.replace('\n计划生育', '')}</label>
                  <input type="number" value={moneyKHHGD} onChange={(e) => setMoneyKHHGD(e.target.value)} className="w-full px-2 py-0.5 border border-gray-300 rounded text-[11px] h-[27px] focus:outline-none focus:ring-1 focus:ring-red-200 focus:border-red-500" />
                </div>
                <div key="funeral">
                  <label className="text-[10px] font-semibold text-black block mb-0.5">{t.union.care.columns.moneyFuneral.replace('\n葬礼', '')}</label>
                  <input type="number" value={moneyFuneral} onChange={(e) => setMoneyFuneral(e.target.value)} className="w-full px-2 py-0.5 border border-gray-300 rounded text-[11px] h-[27px] focus:outline-none focus:ring-1 focus:ring-red-200 focus:border-red-500" />
                </div>
                <div key="difficult">
                  <label className="text-[10px] font-semibold text-black block mb-0.5">{t.union.care.columns.moneyDifficult.replace('\n困难', '')}</label>
                  <input type="number" value={moneyDifficult} onChange={(e) => setMoneyDifficult(e.target.value)} className="w-full px-2 py-0.5 border border-gray-300 rounded text-[11px] h-[27px] focus:outline-none focus:ring-1 focus:ring-red-200 focus:border-red-500" />
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Footer - Compact */}
        <div className="flex justify-end gap-2 px-3 py-2.5 bg-gray-50 border-t">
          <Button variant="ghost" size="sm" onClick={handleCancel} disabled={createMutation.isPending} className="h-7 px-3 text-xs">{t.union.common.cancel}</Button>
          <Button size="sm" onClick={handleSubmit} disabled={createMutation.isPending || (!!editingData && !hasChanges)} className={`h-7 px-3 text-xs ${createMutation.isPending ? '!bg-red-700' : '!bg-red-600 hover:!bg-red-700'} !text-white`}>
            {createMutation.isPending ? t.union.common.processing : editingData ? t.union.common.save : t.union.common.add}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}
