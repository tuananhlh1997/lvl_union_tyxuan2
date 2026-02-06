import { useState, useEffect } from 'react'
import { useMutation, useQuery } from '@tanstack/react-query'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, VisuallyHidden } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { toast } from '@/components/ui/use-toast'
import { Combobox } from '@/components/ui/combobox'
import { getPersonDetailApi, createUnionGoldHeartFundApi, updateUnionGoldHeartFundApi, type UnionGoldHeartFund } from './api'
import { useLanguage } from '@/shared/i18n/useLanguage'

interface AddUnionGoldHeartFundDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onSuccess: () => void
  editingData?: UnionGoldHeartFund | null
}

export default function AddUnionGoldHeartFundDialog({
  open,
  onOpenChange,
  onSuccess,
  editingData,
}: AddUnionGoldHeartFundDialogProps) {
  const { t } = useLanguage()
  const [personID, setPersonID] = useState('')
  const [personName, setPersonName] = useState('')
  const [department, setDepartment] = useState('')
  const [moneyGold, setMoneyGold] = useState('')
  const [remark, setRemark] = useState('')
  const [searchEmployee, setSearchEmployee] = useState('')
  const [monthYear, setMonthYear] = useState(new Date().getFullYear().toString())

  const { data: personDetail } = useQuery({
    queryKey: ['personDetail', personID],
    queryFn: async () => {
      if (!personID) return null
      const response = await getPersonDetailApi(personID)
      return response.data.data
    },
    enabled: !!personID,
  })

  useEffect(() => {
    if (personDetail) {
      setPersonName(personDetail.person_Name)
      setDepartment(personDetail.department_Current)
    }
  }, [personDetail])

  useEffect(() => {
    if (editingData && open) {
      setPersonID(editingData.person_ID)
      setSearchEmployee(editingData.person_ID)
      setPersonName(editingData.person_Name)
      setDepartment(editingData.department_Current)
      setMoneyGold(editingData.money_Gold?.toString() || '')
      setRemark(editingData.remark || '')
      setMonthYear(editingData.month_Year || new Date().getFullYear().toString())
    } else if (!open) {
      resetForm()
    }
  }, [editingData, open])

  useEffect(() => {
    if (!searchEmployee && !editingData) {
      setPersonName('')
      setDepartment('')
      setPersonID('')
    }
  }, [searchEmployee, editingData])

  const mutation = useMutation({
    mutationFn: async () => {
      const payload = {
        personSerialKey: personID,
        monthYear,
        moneyGold: Number(moneyGold),
        remark,
      }
      if (editingData) {
        return updateUnionGoldHeartFundApi(payload)
      }
      return createUnionGoldHeartFundApi(payload)
    },
    onSuccess: () => {
      toast({
        title: t.union.common.success,
        description: editingData ? t.union.dialog.editSuccess : t.union.dialog.addSuccess,
        variant: 'success',
      })
      resetForm()
      onOpenChange(false)
      onSuccess()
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
    setPersonID('')
    setPersonName('')
    setDepartment('')
    setMoneyGold('')
    setRemark('')
    setSearchEmployee('')
    setMonthYear(new Date().getFullYear().toString())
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
    if (!moneyGold) {
      toast({
        title: t.union.common.error,
        description: t.union.care.pleaseEnterAmount,
        variant: 'destructive',
      })
      return
    }
    mutation.mutate()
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
      <DialogContent className="max-w-[35vw] max-h-[70vh] p-0 flex flex-col gap-0 border-0 shadow-lg rounded-lg overflow-hidden">
        <VisuallyHidden><DialogTitle>{editingData ? t.union.dialog.editTitle : t.union.dialog.addTitle}</DialogTitle></VisuallyHidden>

        {/* Header - Compact */}
        <div className="flex items-center justify-between px-4 py-2.5 bg-red-600">
          <span className="text-sm font-medium text-white">{editingData ? t.union.dialog.editTitle : t.union.dialog.addTitle}</span>
          <button onClick={handleCancel} className="text-white/80 hover:text-white text-lg leading-none">&times;</button>
        </div>

        <div className="flex-1 overflow-y-auto p-2">
          <div className="space-y-1.5">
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
              </div>
            </div>

            <div className="border border-gray-200 rounded p-2 bg-gray-50/30">
              <h3 className="text-[11px] font-bold mb-1 text-red-700">{t.union.common.year.replace(':', '')}</h3>
              {editingData ? (
                <input
                  type="text"
                  value={monthYear}
                  disabled
                  className="w-full px-2 py-0.5 border border-gray-300 rounded text-[11px] leading-tight h-[27px] bg-gray-100"
                />
              ) : (
                <Combobox
                  options={Array.from({ length: 10 }, (_, i) => {
                    const year = new Date().getFullYear() - i
                    return { label: year.toString(), value: year.toString() }
                  })}
                  value={monthYear}
                  onValueChange={setMonthYear}
                  placeholder={t.union.common.selectYear}
                />
              )}
            </div>

            <div className="border border-gray-200 rounded p-2 bg-gray-50/30">
              <h3 className="text-[11px] font-bold mb-1 text-red-700">{t.union.care.fundInfo}</h3>
              <div className="grid grid-cols-6 gap-x-2 gap-y-1">
                <div className="col-span-3">
                  <label className="text-[10px] font-semibold text-black block mb-0.5">{t.union.care.columns.moneyAmount.replace('\n金额', '')} <span className="text-red-500">*</span></label>
                  <input
                    type="number"
                    placeholder={t.union.care.enterAmount}
                    value={moneyGold}
                    onChange={(e) => setMoneyGold(e.target.value)}
                    className="w-full px-2 py-0.5 border border-gray-300 rounded text-[11px] leading-tight h-[27px] focus:outline-none focus:ring-1 focus:ring-red-200 focus:border-red-500"
                  />
                </div>
                <div className="col-span-3">
                  <label className="text-[10px] font-semibold text-black block mb-0.5">{t.union.care.columns.remark.replace('\n备注', '')}</label>
                  <input
                    type="text"
                    placeholder={t.union.care.enterNote}
                    value={remark}
                    onChange={(e) => setRemark(e.target.value)}
                    className="w-full px-2 py-0.5 border border-gray-300 rounded text-[11px] leading-tight h-[27px] focus:outline-none focus:ring-1 focus:ring-red-200 focus:border-red-500"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Footer - Compact */}
        <div className="flex justify-end gap-2 px-3 py-2.5 bg-gray-50 border-t">
          <Button variant="ghost" size="sm" onClick={handleCancel} disabled={mutation.isPending} className="h-7 px-3 text-xs">{t.union.common.cancel}</Button>
          <Button size="sm" onClick={handleSubmit} disabled={mutation.isPending} className={`h-7 px-3 text-xs ${mutation.isPending ? '!bg-red-700' : '!bg-red-600 hover:!bg-red-700'} !text-white`}>
            {mutation.isPending ? t.union.common.processing : editingData ? t.union.common.save : t.union.common.add}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}
