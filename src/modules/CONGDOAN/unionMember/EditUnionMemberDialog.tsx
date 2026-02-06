import { useState, useEffect } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { useLanguage } from '@/shared/i18n/useLanguage'
import { Dialog, DialogContent, DialogTitle, VisuallyHidden } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { useToast } from '@/components/ui/use-toast'
import { updateUnionMemberApi } from './api'
import type { UnionMember } from './api'

interface EditUnionMemberDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onSuccess?: (updatedData?: any) => void
  memberData: UnionMember | null
}

export default function EditUnionMemberDialog({ open, onOpenChange, onSuccess, memberData }: EditUnionMemberDialogProps) {
  const { toast } = useToast()
  const { t } = useLanguage()
  const queryClient = useQueryClient()
  const [formData, setFormData] = useState<Partial<UnionMember>>({})
  const [isLoading, setIsLoading] = useState(false)
  const [initialData, setInitialData] = useState<Partial<UnionMember>>({})

  useEffect(() => {
    if (open && memberData) {
      const normalized = {
        ...memberData,
        ngayVaoDoan: memberData.ngayVaoDoan?.split('T')[0] || '',
        appoinment_Date: memberData.appoinment_Date?.split('T')[0] || '',
        ngayVaoDang: memberData.ngayVaoDang?.split('T')[0] || ''
      }
      setFormData(normalized)
      setInitialData(normalized)
    }
  }, [open, memberData])

  const hasChanges = JSON.stringify(formData) !== JSON.stringify(initialData)

  const handleSubmit = async () => {
    try {
      if (!memberData?.person_ID) return

      setIsLoading(true)
      const payload = {
        person_Serial_Key: memberData.person_ID,
        date_Join_Union: formData.ngayVaoDoan || null,
        decided_Number: formData.decided_Number || '',
        appoiment_Date: formData.appoinment_Date || null,
        political_Level: formData.political_Level || '',
        move_To: formData.chuyenDen || '',
        move_Away: formData.chuyenDi || '',
        position_Union: formData.chucVuDoan || '',
        card_Union: formData.theDoan || '',
        place_Join_Union: formData.noiVaoDoan || '',
        position_Party: formData.chucVuDang || '',
        card_Party: formData.theDang || '',
        date_Join_Party: formData.ngayVaoDang || null,
        place_Join_Party: formData.noiVaoDang || '',
        remark: formData.remark || ''
      }

      const response = await updateUnionMemberApi(payload)

      if (response.data.success) {
        // await queryClient.invalidateQueries({ queryKey: ['unionMembers'] }) // Disable auto refetch
        toast({ title: t.union.common.success, description: t.union.member.dialog.successUpdate, variant: 'success' })

        const updatedData = { ...memberData, ...formData }
        onSuccess?.(updatedData)
        onOpenChange(false)
      } else {
        toast({ title: t.union.common.error, description: response.data.messageVi || t.union.member.dialog.errorUpdate, variant: 'destructive' })
      }
    } catch (error) {
      toast({ title: t.union.common.error, description: t.union.member.dialog.errorUpdate, variant: 'destructive' })
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-[40vw] max-h-[85vh] p-0 gap-0 border-0 shadow-lg rounded-lg overflow-hidden" aria-describedby={undefined} onInteractOutside={(e) => e.preventDefault()} onEscapeKeyDown={(e) => e.preventDefault()}>
        <VisuallyHidden><DialogTitle>{t.union.member.dialog.editTitle}</DialogTitle></VisuallyHidden>

        {/* Header - Compact */}
        <div className="flex items-center justify-between px-4 py-2.5 bg-red-600">
          <span className="text-sm font-medium text-white">{t.union.member.dialog.editTitle}</span>
          <button onClick={() => onOpenChange(false)} className="text-white/80 hover:text-white text-lg leading-none">&times;</button>
        </div>

        {/* Content */}
        <div className="p-3 overflow-y-auto max-h-[65vh]">
          <div className="space-y-3">
            {/* Thông tin cơ bản */}
            <div className="border border-gray-200 rounded p-2 bg-gray-50/30">
              <h3 className="text-[11px] font-bold mb-2 text-red-700 uppercase border-b border-gray-200 pb-1">{t.union.member.dialog.infoBasic}</h3>
              <div className="grid grid-cols-6 gap-x-3 gap-y-2">
                <div className="col-span-2">
                  <label className="text-[10px] font-semibold text-gray-700 block mb-0.5">{t.union.member.labels.fullName}</label>
                  <input type="text" value={formData.person_Name || ''} disabled className="w-full px-2 py-1 border border-gray-300 rounded text-[11px] bg-gray-100" />
                </div>
                <div className="col-span-2">
                  <label className="text-[10px] font-semibold text-gray-700 block mb-0.5">{t.union.member.labels.personId}</label>
                  <input type="text" value={formData.person_ID || ''} disabled className="w-full px-2 py-1 border border-gray-300 rounded text-[11px] bg-gray-100" />
                </div>
                <div className="col-span-2">
                  <label className="text-[10px] font-semibold text-gray-700 block mb-0.5">{t.union.member.labels.decidedNumber}</label>
                  <input type="text" value={formData.decided_Number || ''} onChange={(e) => setFormData({ ...formData, decided_Number: e.target.value })} className="w-full px-2 py-1 border border-gray-300 rounded text-[11px] focus:border-red-500 focus:ring-1 focus:ring-red-200 outline-none transition-all" />
                </div>
                <div className="col-span-2">
                  <label className="text-[10px] font-semibold text-gray-700 block mb-0.5">{t.union.member.labels.politicalLevel}</label>
                  <input type="text" value={formData.political_Level || ''} onChange={(e) => setFormData({ ...formData, political_Level: e.target.value })} className="w-full px-2 py-1 border border-gray-300 rounded text-[11px] focus:border-red-500 focus:ring-1 focus:ring-red-200 outline-none transition-all" />
                </div>
                <div className="col-span-2">
                  <label className="text-[10px] font-semibold text-gray-700 block mb-0.5">{t.union.member.labels.moveIn}</label>
                  <input type="text" value={formData.chuyenDen || ''} onChange={(e) => setFormData({ ...formData, chuyenDen: e.target.value })} className="w-full px-2 py-1 border border-gray-300 rounded text-[11px] focus:border-red-500 focus:ring-1 focus:ring-red-200 outline-none transition-all" />
                </div>
                <div className="col-span-2">
                  <label className="text-[10px] font-semibold text-gray-700 block mb-0.5">{t.union.member.labels.moveOut}</label>
                  <input type="text" value={formData.chuyenDi || ''} onChange={(e) => setFormData({ ...formData, chuyenDi: e.target.value })} className="w-full px-2 py-1 border border-gray-300 rounded text-[11px] focus:border-red-500 focus:ring-1 focus:ring-red-200 outline-none transition-all" />
                </div>
              </div>
            </div>

            {/* Thông tin công đoàn */}
            <div className="border border-gray-200 rounded p-2 bg-gray-50/30">
              <h3 className="text-[11px] font-bold mb-2 text-red-700 uppercase border-b border-gray-200 pb-1">{t.union.member.dialog.infoUnion}</h3>
              <div className="grid grid-cols-4 gap-x-3 gap-y-2">
                <div className="col-span-2">
                  <label className="text-[10px] font-semibold text-gray-700 block mb-0.5">{t.union.member.labels.appointDate}</label>
                  <input type="date" value={formData.appoinment_Date || ''} onChange={(e) => setFormData({ ...formData, appoinment_Date: e.target.value })} className="w-full px-2 py-1 border border-gray-300 rounded text-[11px] focus:border-red-500 focus:ring-1 focus:ring-red-200 outline-none transition-all" />
                </div>
                <div className="col-span-2">
                  <label className="text-[10px] font-semibold text-gray-700 block mb-0.5">{t.union.member.labels.joinUnionDate}</label>
                  <input type="date" value={formData.ngayVaoDoan || ''} onChange={(e) => setFormData({ ...formData, ngayVaoDoan: e.target.value })} className="w-full px-2 py-1 border border-gray-300 rounded text-[11px] focus:border-red-500 focus:ring-1 focus:ring-red-200 outline-none transition-all" />
                </div>
                <div className="col-span-2">
                  <label className="text-[10px] font-semibold text-gray-700 block mb-0.5">{t.union.member.labels.unionPosition}</label>
                  <input type="text" value={formData.chucVuDoan || ''} onChange={(e) => setFormData({ ...formData, chucVuDoan: e.target.value })} className="w-full px-2 py-1 border border-gray-300 rounded text-[11px] focus:border-red-500 focus:ring-1 focus:ring-red-200 outline-none transition-all" />
                </div>
                <div className="col-span-2">
                  <label className="text-[10px] font-semibold text-gray-700 block mb-0.5">{t.union.member.labels.unionCard}</label>
                  <input type="text" value={formData.theDoan || ''} onChange={(e) => setFormData({ ...formData, theDoan: e.target.value })} className="w-full px-2 py-1 border border-gray-300 rounded text-[11px] focus:border-red-500 focus:ring-1 focus:ring-red-200 outline-none transition-all" />
                </div>
                <div className="col-span-4">
                  <label className="text-[10px] font-semibold text-gray-700 block mb-0.5">{t.union.member.labels.unionPlace}</label>
                  <input type="text" value={formData.noiVaoDoan || ''} onChange={(e) => setFormData({ ...formData, noiVaoDoan: e.target.value })} className="w-full px-2 py-1 border border-gray-300 rounded text-[11px] focus:border-red-500 focus:ring-1 focus:ring-red-200 outline-none transition-all" />
                </div>
              </div>
            </div>

            {/* Thông tin đảng */}
            <div className="border border-gray-200 rounded p-2 bg-gray-50/30">
              <h3 className="text-[11px] font-bold mb-2 text-red-700 uppercase border-b border-gray-200 pb-1">{t.union.member.dialog.infoParty}</h3>
              <div className="grid grid-cols-4 gap-x-3 gap-y-2">
                <div className="col-span-2">
                  <label className="text-[10px] font-semibold text-gray-700 block mb-0.5">{t.union.member.labels.partyPosition}</label>
                  <input type="text" value={formData.chucVuDang || ''} onChange={(e) => setFormData({ ...formData, chucVuDang: e.target.value })} className="w-full px-2 py-1 border border-gray-300 rounded text-[11px] focus:border-red-500 focus:ring-1 focus:ring-red-200 outline-none transition-all" />
                </div>
                <div className="col-span-2">
                  <label className="text-[10px] font-semibold text-gray-700 block mb-0.5">{t.union.member.labels.partyCard}</label>
                  <input type="text" value={formData.theDang || ''} onChange={(e) => setFormData({ ...formData, theDang: e.target.value })} className="w-full px-2 py-1 border border-gray-300 rounded text-[11px] focus:border-red-500 focus:ring-1 focus:ring-red-200 outline-none transition-all" />
                </div>
                <div className="col-span-2">
                  <label className="text-[10px] font-semibold text-gray-700 block mb-0.5">{t.union.member.labels.joinPartyDate}</label>
                  <input type="date" value={formData.ngayVaoDang || ''} onChange={(e) => setFormData({ ...formData, ngayVaoDang: e.target.value })} className="w-full px-2 py-1 border border-gray-300 rounded text-[11px] focus:border-red-500 focus:ring-1 focus:ring-red-200 outline-none transition-all" />
                </div>
                <div className="col-span-2">
                  <label className="text-[10px] font-semibold text-gray-700 block mb-0.5">{t.union.member.labels.partyPlace}</label>
                  <input type="text" value={formData.noiVaoDang || ''} onChange={(e) => setFormData({ ...formData, noiVaoDang: e.target.value })} className="w-full px-2 py-1 border border-gray-300 rounded text-[11px] focus:border-red-500 focus:ring-1 focus:ring-red-200 outline-none transition-all" />
                </div>
              </div>
            </div>

            {/* Ghi chú */}
            <div className="border border-gray-200 rounded p-2 bg-gray-50/30">
              <h3 className="text-[11px] font-bold mb-2 text-red-700 uppercase border-b border-gray-200 pb-1">{t.union.member.dialog.remark}</h3>
              <div>
                <textarea value={formData.remark || ''} onChange={(e) => setFormData({ ...formData, remark: e.target.value })} className="w-full px-2 py-1 border border-gray-300 rounded text-[11px] focus:border-red-500 focus:ring-1 focus:ring-red-200 outline-none transition-all min-h-[50px]" placeholder={t.union.member.placeholders.remark} />
              </div>
            </div>
          </div>
        </div>

        {/* Footer - Compact */}
        <div className="flex justify-end gap-2 px-3 py-2.5 bg-gray-50 border-t">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => onOpenChange(false)}
            className="h-7 px-3 text-xs"
            disabled={isLoading}
          >
            {t.union.common.cancel}
          </Button>
          <Button
            size="sm"
            onClick={handleSubmit}
            disabled={isLoading || !hasChanges}
            className="h-7 px-3 text-xs !bg-red-600 hover:!bg-red-700 !text-white"
          >
            {isLoading ? t.union.dialog.saving : t.union.common.save}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}
