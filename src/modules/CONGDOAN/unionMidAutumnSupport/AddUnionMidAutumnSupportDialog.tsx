import { useState, useEffect, useMemo } from 'react'
import { useMutation, useQuery } from '@tanstack/react-query'
import { useLanguage } from '@/shared/i18n/useLanguage'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { toast } from '@/components/ui/use-toast'
import { Combobox } from '@/components/ui/combobox'
import { createUnionMidAutumnSupportApi, getChildInfoApi, type UnionMidAutumnSupport } from './api'

interface AddUnionMidAutumnSupportDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onSuccess: () => void
  editingData?: UnionMidAutumnSupport | null
  editingMultiple?: boolean
  selectedMembers?: UnionMidAutumnSupport[]
  year?: string
}

export default function AddUnionMidAutumnSupportDialog({
  open,
  onOpenChange,
  onSuccess,
  editingData,
  editingMultiple,
  selectedMembers,
  year,
}: AddUnionMidAutumnSupportDialogProps) {
  const [personID, setPersonID] = useState('')
  const [sothe, setSothe] = useState('')
  const [personName, setPersonName] = useState('')
  const [department, setDepartment] = useState('')
  const [tenChongVo, setTenChongVo] = useState('')
  const [tenCon, setTenCon] = useState('')
  const [namsinh, setNamsinh] = useState('')
  const [relationshipSTT, setRelationshipSTT] = useState<number | null>(null)
  const [money, setMoney] = useState('')
  const [loadChildren, setLoadChildren] = useState(false)
  const { t } = useLanguage()

  const { data: childrenList = [], isLoading: childrenLoading } = useQuery({
    queryKey: ['childInfo', personID],
    queryFn: async () => {
      if (!personID) return []
      const response = await getChildInfoApi(personID)
      return response.data.data || []
    },
    enabled: !!personID && loadChildren && !editingData,
  })

  useEffect(() => {
    if (!childrenLoading && loadChildren && !editingData && personID) {
      if (childrenList.length === 0) {
        toast({
          title: t.union.common.message,
          description: t.union.midAutumn.messages.noChildren,
          variant: 'destructive',
        })
        setLoadChildren(false)
      } else {
        setTenCon(childrenList[0].relationship_Name)
        setRelationshipSTT(childrenList[0].relationship_STT)
      }
    }
  }, [childrenLoading, childrenList, loadChildren, editingData, personID])

  const childOptions = useMemo(() =>
    childrenList.map(child => ({
      value: child.relationship_Name,
      label: child.relationship_Name
    })), [childrenList]
  )

  useEffect(() => {
    if (editingData && open) {
      setPersonID(editingData.person_ID)
      setSothe(editingData.homie_ID || '')
      setPersonName(editingData.person_Name)
      setDepartment(editingData.department_Current)
      setTenChongVo(editingData.tenChongVo)
      setTenCon(editingData.tenCon)
      setNamsinh(editingData.namsinh?.toString() || '')
      setRelationshipSTT(editingData.relationship_STT)
      setMoney(editingData.money?.toString() || '')
    } else if (!open) {
      resetForm()
    }
  }, [editingData, open])

  const mutation = useMutation({
    mutationFn: async () => {
      if (editingMultiple && selectedMembers && selectedMembers.length > 0) {
        const promises = selectedMembers.map(member =>
          createUnionMidAutumnSupportApi({
            personSerialKey: member.person_ID,
            relationshipSTT: member.relationship_STT,
            year: Number(year),
            money: Number(money),
          })
        )
        return Promise.all(promises)
      }
      return createUnionMidAutumnSupportApi({
        personSerialKey: personID,
        relationshipSTT: relationshipSTT!,
        year: Number(year),
        money: Number(money),
      })
    },
    onSuccess: () => {
      toast({
        title: t.union.common.success,
        description: editingMultiple ? t.union.common.updateSuccess : editingData ? t.union.common.updateSuccess : t.union.common.addSuccess,
        variant: 'success',
      })
      resetForm()
      onOpenChange(false)
      onSuccess()
    },
    onError: (error: any) => {
      const message = error?.response?.data?.messageVi || error?.response?.data?.message || t.union.common.actionFailed
      toast({
        title: t.union.common.error,
        description: message,
        variant: 'destructive',
      })
    },
  })

  const resetForm = () => {
    setPersonID('')
    setSothe('')
    setPersonName('')
    setDepartment('')
    setTenChongVo('')
    setTenCon('')
    setNamsinh('')
    setRelationshipSTT(null)
    setMoney('')
    setLoadChildren(false)
  }

  const handleSearchChildren = () => {
    if (!sothe) {
      toast({
        title: t.union.common.error,
        description: t.union.midAutumn.messages.enterPersonId,
        variant: 'destructive',
      })
      return
    }
    setPersonID(sothe)
    setLoadChildren(true)
  }

  const handleSubmit = () => {
    if (editingMultiple) {
      if (!money) {
        toast({
          title: t.union.common.error,
          description: t.union.midAutumn.messages.enterMoney,
          variant: 'destructive',
        })
        return
      }
      mutation.mutate()
      return
    }
    if (!tenCon) {
      toast({
        title: t.union.common.error,
        description: t.union.midAutumn.messages.selectChild,
        variant: 'destructive',
      })
      return
    }
    if (!money) {
      toast({
        title: t.union.common.error,
        description: t.union.midAutumn.messages.enterMoney,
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
      if (newOpen === false && !mutation.isPending) {
        // Only allow closing via Cancel button, not outside click
      }
    }}>
      <DialogContent className={`${editingMultiple ? 'max-w-[25vw]' : 'max-w-[40vw]'} max-h-[75vh] p-2 flex flex-col`}>
        <DialogHeader className="pb-0.5 border-b border-gray-200">
          <DialogTitle className="text-sm font-bold">{editingMultiple ? t.union.midAutumn.dialog.updateMoneyTitle : editingData ? t.union.midAutumn.dialog.editTitle : t.union.midAutumn.dialog.addTitle}</DialogTitle>
        </DialogHeader>

        <div className="flex-1 overflow-y-auto px-1.5 py-0.5">
          <div className="space-y-1.5">
            {editingMultiple ? (
              <div className="border border-gray-200 rounded p-2 bg-gray-50/30">
                <h3 className="text-[11px] font-bold mb-1 text-red-700">{t.union.midAutumn.dialog.supportInfo}</h3>
                <div>
                  <label className="text-[10px] font-semibold text-black block mb-0.5">{t.union.midAutumn.labels.supportMoney} <span className="text-red-500">*</span></label>
                  <input
                    type="number"
                    placeholder={t.union.midAutumn.placeholders.supportMoney}
                    value={money}
                    onChange={(e) => setMoney(e.target.value)}
                    className="w-full px-2 py-0.5 border border-gray-300 rounded text-[11px] leading-tight h-[27px]"
                  />
                </div>
              </div>
            ) : (
              <>
                {!editingData && (
                  <div className="border border-gray-200 rounded p-2 bg-gray-50/30">
                    <h3 className="text-[11px] font-bold mb-1 text-red-700">{t.union.common.search}</h3>
                    <div className="flex gap-1">
                      <input
                        type="text"
                        placeholder={t.union.midAutumn.placeholders.enterPersonId}
                        value={sothe}
                        onChange={(e) => setSothe(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') {
                            handleSearchChildren()
                          }
                        }}
                        className="flex-1 px-2 py-0.5 border border-gray-300 rounded text-[11px] leading-tight h-[27px]"
                      />
                      <Button
                        size="sm"
                        onClick={handleSearchChildren}
                        disabled={childrenLoading}
                        className="!px-2 !py-0.5 !h-[27px] !text-xs !bg-blue-600 hover:!bg-blue-700 !text-white"
                      >
                        {childrenLoading ? t.union.common.loading : t.union.common.searchButton}
                      </Button>
                    </div>
                  </div>
                )}

                {editingData && (
                  <div className="border border-gray-200 rounded p-2 bg-gray-50/30">
                    <h3 className="text-[11px] font-bold mb-1 text-red-700">{t.union.midAutumn.dialog.employeeInfo}</h3>
                    <div className="grid grid-cols-4 gap-x-2 gap-y-1">
                      <div className="col-span-2">
                        <label className="text-[10px] font-semibold text-black block mb-0.5">{t.union.member.labels.fullName}</label>
                        <input
                          type="text"
                          value={personName}
                          disabled
                          className="w-full px-2 py-0.5 border border-gray-300 rounded text-[11px] leading-tight h-[27px] bg-gray-100"
                        />
                      </div>
                      <div className="col-span-2">
                        <label className="text-[10px] font-semibold text-black block mb-0.5">{t.union.midAutumn.columns.department}</label>
                        <input
                          type="text"
                          value={department}
                          disabled
                          className="w-full px-2 py-0.5 border border-gray-300 rounded text-[11px] leading-tight h-[27px] bg-gray-100"
                        />
                      </div>
                      <div className="col-span-2">
                        <label className="text-[10px] font-semibold text-black block mb-0.5">{t.union.midAutumn.labels.spouseName}</label>
                        <input
                          type="text"
                          value={tenChongVo}
                          disabled
                          className="w-full px-2 py-0.5 border border-gray-300 rounded text-[11px] leading-tight h-[27px] bg-gray-100"
                        />
                      </div>
                      <div className="col-span-2">
                        <label className="text-[10px] font-semibold text-black block mb-0.5">{t.union.midAutumn.labels.childName}</label>
                        <input
                          type="text"
                          value={tenCon}
                          disabled
                          className="w-full px-2 py-0.5 border border-gray-300 rounded text-[11px] leading-tight h-[27px] bg-gray-100"
                        />
                      </div>
                      <div className="col-span-2">
                        <label className="text-[10px] font-semibold text-black block mb-0.5">{t.union.midAutumn.labels.yearOfBirth}</label>
                        <input
                          type="text"
                          value={namsinh}
                          disabled
                          className="w-full px-2 py-0.5 border border-gray-300 rounded text-[11px] leading-tight h-[27px] bg-gray-100"
                        />
                      </div>
                    </div>
                  </div>
                )}

                <div className="border border-gray-200 rounded p-2 bg-gray-50/30">
                  <h3 className="text-[11px] font-bold mb-1 text-red-700">{t.union.midAutumn.dialog.supportInfo}</h3>
                  <div className="grid grid-cols-4 gap-x-2 gap-y-1">
                    {!editingData && (
                      <div className="col-span-2">
                        <label className="text-[10px] font-semibold text-black block mb-0.5">{t.union.midAutumn.labels.childName} <span className="text-red-500">*</span></label>
                        <Combobox
                          options={childOptions}
                          value={tenCon}
                          onValueChange={(value) => {
                            setTenCon(value)
                            const selected = childrenList.find(c => c.relationship_Name === value)
                            if (selected) setRelationshipSTT(selected.relationship_STT)
                          }}
                          placeholder={childrenLoading ? t.union.common.loading : t.union.common.select}
                          compact
                          inDialog
                        />
                      </div>
                    )}
                    <div className={editingData ? 'col-span-4' : 'col-span-2'}>
                      <label className="text-[10px] font-semibold text-black block mb-0.5">{t.union.midAutumn.labels.supportMoney} <span className="text-red-500">*</span></label>
                      <input
                        type="number"
                        placeholder={t.union.midAutumn.placeholders.supportMoney}
                        value={money}
                        onChange={(e) => setMoney(e.target.value)}
                        className="w-full px-2 py-0.5 border border-gray-300 rounded text-[11px] leading-tight h-[27px]"
                      />
                    </div>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>

        <DialogFooter className="pt-0.5">
          <Button variant="outline" size="sm" onClick={handleCancel} disabled={mutation.isPending}>{t.union.common.cancel}</Button>
          <Button size="sm" onClick={handleSubmit} disabled={mutation.isPending} className={`${mutation.isPending ? '!bg-red-700' : '!bg-red-600 hover:!bg-red-700'}`}>
            {mutation.isPending ? t.union.common.processing : editingMultiple ? t.union.common.update : editingData ? t.union.common.update : t.union.common.add}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
