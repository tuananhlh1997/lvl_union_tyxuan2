import { useState, useEffect, useMemo } from 'react'
import { useMutation, useQuery } from '@tanstack/react-query'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { toast } from '@/components/ui/use-toast'
import { Combobox } from '@/components/ui/combobox'
import { createUnionChildWellStudyingApi, updateUnionChildWellStudyingApi, getChildInfoApi, type UnionChildWellStudying } from './api'
import { useLanguage } from '@/shared/i18n/useLanguage'

interface AddUnionChildWellStudyingDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onSuccess: () => void
  editingData?: UnionChildWellStudying | null
  year?: string
}

export default function AddUnionChildWellStudyingDialog({
  open,
  onOpenChange,
  onSuccess,
  editingData,
  year,
}: AddUnionChildWellStudyingDialogProps) {
  const { t } = useLanguage()
  const [personID, setPersonID] = useState('')
  const [sothe, setSothe] = useState('')
  const [tenCon, setTenCon] = useState('')
  const [relationshipSTT, setRelationshipSTT] = useState<number | null>(null)
  const [namSinh, setNamSinh] = useState('')
  const [lop, setLop] = useState('')
  const [noiHoc, setNoiHoc] = useState('')
  const [remark, setRemark] = useState('')
  const [loadChildren, setLoadChildren] = useState(false)

  const lopOptions = useMemo(() =>
    Array.from({ length: 12 }, (_, i) => ({
      value: (i + 1).toString(),
      label: (i + 1).toString()
    })), []
  )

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
          description: t.union.childStudying.dialog.noChildFound,
          variant: 'destructive',
        })
        setLoadChildren(false)
      } else {
        setTenCon(childrenList[0].relationship_Name)
        setRelationshipSTT(childrenList[0].relationship_STT)
      }
    }
  }, [childrenLoading, childrenList, loadChildren, editingData, personID, t])

  const childOptions = useMemo(() =>
    childrenList.map(child => ({
      value: child.relationship_Name,
      label: child.relationship_Name
    })), [childrenList]
  )

  useEffect(() => {
    if (editingData && open) {
      setPersonID(editingData.person_ID)
      setSothe(editingData.sothe || '')
      setTenCon(editingData.tenCon)
      setRelationshipSTT(editingData.relationship_STT)
      setNamSinh(editingData.namSinh?.toString() || '')
      setLop(editingData.lop || '')
      setNoiHoc(editingData.noiHoc || '')
      setRemark(editingData.remark || '')
    } else if (!open) {
      resetForm()
    }
  }, [editingData, open])

  const mutation = useMutation({
    mutationFn: async () => {
      const payload = {
        person_Serial_Key: personID,
        relationship_STT: relationshipSTT!,
        year: year || new Date().getFullYear().toString(),
        class: lop,
        place: noiHoc,
        remark,
        namSinh: Number(namSinh),
      }
      if (editingData) {
        return updateUnionChildWellStudyingApi(payload)
      }
      return createUnionChildWellStudyingApi(payload)
    },
    onSuccess: () => {
      toast({
        title: t.union.common.success,
        description: editingData ? t.union.childStudying.dialog.successUpdate : t.union.childStudying.dialog.successAdd,
        variant: 'success',
      })
      resetForm()
      onOpenChange(false)
      onSuccess()
    },
    onError: (error: any) => {
      const message = error?.response?.data?.messageVi || error?.response?.data?.message || t.union.childStudying.dialog.failUpdate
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
    setTenCon('')
    setRelationshipSTT(null)
    setNamSinh('')
    setLop('')
    setNoiHoc('')
    setRemark('')
    setLoadChildren(false)
  }

  const handleSearchChildren = () => {
    if (!sothe) {
      toast({
        title: t.union.common.error,
        description: t.union.childStudying.dialog.cardRequired,
        variant: 'destructive',
      })
      return
    }
    setPersonID(sothe)
    setLoadChildren(true)
  }

  const handleSubmit = () => {
    if (!tenCon) {
      toast({
        title: t.union.common.error,
        description: t.union.childStudying.dialog.childNameRequired,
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
      <DialogContent className="max-w-[35vw] max-h-[70vh] p-2 flex flex-col">
        <DialogHeader className="pb-0.5 border-b border-gray-200">
          <DialogTitle className="text-sm font-bold">{editingData ? t.union.childStudying.dialog.editTitle : t.union.childStudying.dialog.addTitle}</DialogTitle>
        </DialogHeader>

        <div className="flex-1 overflow-y-auto px-1.5 py-0.5">
          <div className="space-y-1.5">
            {!editingData && (
              <div className="border border-gray-200 rounded p-2 bg-gray-50/30">
                <h3 className="text-[11px] font-bold mb-1 text-red-700">{t.union.childStudying.labels.search}</h3>
                <div className="flex gap-1">
                  <input
                    type="text"
                    placeholder={t.union.childStudying.dialog.searchPlaceholder}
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
                    {childrenLoading ? t.union.common.loading : t.union.childStudying.buttons.find}
                  </Button>
                </div>
              </div>
            )}

            <div className="border border-gray-200 rounded p-2 bg-gray-50/30">
              <h3 className="text-[11px] font-bold mb-1 text-red-700">{t.union.childStudying.labels.info}</h3>
              <div className="grid grid-cols-6 gap-x-2 gap-y-1">
                <div className="col-span-2">
                  <label className="text-[10px] font-semibold text-black block mb-0.5">{t.union.childStudying.labels.childName} <span className="text-red-500">*</span></label>
                  {editingData ? (
                    <input
                      type="text"
                      value={tenCon}
                      disabled
                      className="w-full px-2 py-0.5 border border-gray-300 rounded text-[11px] leading-tight h-[27px] bg-gray-100"
                    />
                  ) : (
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
                  )}
                </div>
                <div className="col-span-1">
                  <label className="text-[10px] font-semibold text-black block mb-0.5">{t.union.childStudying.labels.birthYear}</label>
                  <input
                    type="number"
                    placeholder={`${t.union.childStudying.labels.birthYear}...`}
                    value={namSinh}
                    onChange={(e) => setNamSinh(e.target.value)}
                    disabled
                    className="w-full px-2 py-0.5 border border-gray-300 rounded text-[11px] leading-tight h-[27px] bg-gray-100"
                  />
                </div>
                <div className="col-span-1">
                  <label className="text-[10px] font-semibold text-black block mb-0.5">{t.union.childStudying.labels.class}</label>
                  <Combobox
                    options={lopOptions}
                    value={lop}
                    onValueChange={setLop}
                    placeholder={t.union.common.select}
                    compact
                    inDialog
                  />
                </div>
                <div className="col-span-1">
                  <label className="text-[10px] font-semibold text-black block mb-0.5">{t.union.childStudying.labels.place}</label>
                  <input
                    type="text"
                    placeholder={`${t.union.childStudying.labels.place}...`}
                    value={noiHoc}
                    onChange={(e) => setNoiHoc(e.target.value)}
                    className="w-full px-2 py-0.5 border border-gray-300 rounded text-[11px] leading-tight h-[27px]"
                  />
                </div>
                <div className="col-span-1">
                  <label className="text-[10px] font-semibold text-black block mb-0.5">{t.union.childStudying.labels.note}</label>
                  <input
                    type="text"
                    placeholder={`${t.union.childStudying.labels.note}...`}
                    value={remark}
                    onChange={(e) => setRemark(e.target.value)}
                    className="w-full px-2 py-0.5 border border-gray-300 rounded text-[11px] leading-tight h-[27px]"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>

        <DialogFooter className="pt-0.5">
          <Button variant="outline" size="sm" onClick={handleCancel} disabled={mutation.isPending}>{t.union.childStudying.buttons.cancel}</Button>
          <Button size="sm" onClick={handleSubmit} disabled={mutation.isPending} className={`${mutation.isPending ? '!bg-red-700' : '!bg-red-600 hover:!bg-red-700'}`}>
            {mutation.isPending ? t.union.common.processing : editingData ? t.union.childStudying.buttons.update : t.union.childStudying.buttons.add}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
