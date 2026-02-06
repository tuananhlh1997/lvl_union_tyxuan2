import { useState, useEffect, useMemo } from 'react'
import { useMutation, useQuery } from '@tanstack/react-query'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, VisuallyHidden } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { Combobox } from '@/components/ui/combobox'
import { createUnionRelationshipApi, updateUnionRelationshipApi, getPersonRelationshipTypesApi, type UnionRelationship } from './api'
import { toast } from '@/components/ui/use-toast'

interface AddUnionRelationshipDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  personSerialKey: string
  createId: string
  onSuccess: () => void
  editingData?: UnionRelationship | null
}

import { useLanguage } from '@/shared/i18n/useLanguage'

export default function AddUnionRelationshipDialog({
  open,
  onOpenChange,
  personSerialKey,
  createId,
  onSuccess,
  editingData,
}: AddUnionRelationshipDialogProps) {
  const { t } = useLanguage()
  const [formData, setFormData] = useState({
    relationshipId: '',
    relationshipName: '',
    relationshipBirthday: '',
    isYear: false,
    homieId: '',
    isWork: false,
    relationshipSTT: 0,
  })

  const { data: relationshipTypes = [] } = useQuery({
    queryKey: ['personRelationshipTypes'],
    queryFn: async () => {
      const response = await getPersonRelationshipTypesApi()
      return response.data.data || []
    },
  })

  const relationshipOptions = useMemo(() =>
    relationshipTypes.map(type => ({
      value: type.person_Relationship_ID,
      label: type.person_Relationship_Name
    })), [relationshipTypes]
  )

  const formatBirthdayForInput = (birthday: string, isYear: boolean): string => {
    if (!birthday) return ''

    if (isYear) {
      return birthday.substring(0, 4)
    }

    const parts = birthday.split('/')
    if (parts.length === 3) {
      const day = parts[0].padStart(2, '0')
      const month = parts[1].padStart(2, '0')
      const year = parts[2]
      return `${year}-${month}-${day}`
    }

    return birthday
  }

  const formatBirthdayForApi = (birthday: string, isYear: boolean): string => {
    if (!birthday) return ''

    if (isYear) {
      return `${birthday}-01-01`
    }

    return birthday
  }

  const getRelationshipIdValue = (value: string): string => {
    const found = relationshipTypes.find(t => t.person_Relationship_Name === value || t.person_Relationship_ID === value)
    return found?.person_Relationship_ID || value
  }

  useEffect(() => {
    if (editingData && open) {
      const selectedType = relationshipTypes.find(t => t.person_Relationship_Name === editingData.person_Relationship_Name)
      const isYearValue = editingData.is_Year_Of_Birth
      const birthdayValue = formatBirthdayForInput(editingData.birthDay || '', isYearValue)

      setFormData({
        relationshipId: selectedType?.person_Relationship_ID || '',
        relationshipName: editingData.relationship_Name || '',
        relationshipBirthday: birthdayValue,
        isYear: isYearValue,
        homieId: editingData.homie_ID || '',
        isWork: editingData.is_Work,
        relationshipSTT: editingData.relationship_STT,
      })
    } else if (!open) {
      setFormData({
        relationshipId: '',
        relationshipName: '',
        relationshipBirthday: '',
        isYear: false,
        homieId: '',
        isWork: false,
        relationshipSTT: 0,
      })
    }
  }, [editingData, open, relationshipTypes])

  const mutation = useMutation({
    mutationFn: () => {
      const relationshipIdValue = getRelationshipIdValue(formData.relationshipId)
      const data = {
        personSerialKey,
        relationshipId: relationshipIdValue,
        relationshipName: formData.relationshipName,
        relationshipBirthday: formatBirthdayForApi(formData.relationshipBirthday, formData.isYear),
        isYear: formData.isYear,
        homieId: formData.homieId,
        isWork: formData.isWork,
        createId,
        relationshipSTT: formData.relationshipSTT,
      }
      console.log('Sending data:', data)
      console.log('createId prop value:', createId)
      console.log('personSerialKey prop value:', personSerialKey)
      return editingData ? updateUnionRelationshipApi(data) : createUnionRelationshipApi(data)
    },
    onSuccess: () => {
      toast({
        title: t.union.common.success,
        description: editingData ? t.union.relationship.messages.updateSuccess : t.union.relationship.messages.addSuccess,
        variant: 'success',
      })
      setFormData({
        relationshipId: '',
        relationshipName: '',
        relationshipBirthday: '',
        isYear: false,
        homieId: '',
        isWork: false,
        relationshipSTT: 0,
      })
      onOpenChange(false)
      onSuccess()
    },
    onError: (error: any) => {
      const message = error?.response?.data?.messageVi || error?.response?.data?.message || t.union.relationship.messages.actionFailed
      toast({
        title: t.union.common.error,
        description: message,
        variant: 'destructive',
      })
    },
  })

  const handleCancel = () => {
    setFormData({
      relationshipId: '',
      relationshipName: '',
      relationshipBirthday: '',
      isYear: false,
      homieId: '',
      isWork: false,
      relationshipSTT: 0,
    })
    onOpenChange(false)
  }

  const handleSubmit = () => {
    if (!formData.relationshipId) {
      toast({
        title: t.union.common.error,
        description: t.union.relationship.messages.pleaseSelectRelationCode,
        variant: 'destructive',
      })
      return
    }
    if (!formData.relationshipName) {
      toast({
        title: t.union.common.error,
        description: t.union.relationship.messages.pleaseEnterRelationName,
        variant: 'destructive',
      })
      return
    }
    mutation.mutate()
  }

  const handleIsYearChange = (checked: boolean) => {
    let birthdayValue = formData.relationshipBirthday
    if (checked && birthdayValue) {
      birthdayValue = birthdayValue.substring(0, 4)
    }
    setFormData({ ...formData, isYear: checked, relationshipBirthday: birthdayValue })
  }

  return (
    <Dialog open={open} onOpenChange={(newOpen) => {
      if (newOpen === false && !mutation.isPending) {
        handleCancel()
      }
    }}>
      <DialogContent className="sm:max-w-md p-0 gap-0 border-0 shadow-lg rounded-lg overflow-hidden" aria-describedby={undefined}>
        <VisuallyHidden><DialogTitle>{editingData ? t.union.relationship.dialog.editTitle : t.union.relationship.dialog.addTitle}</DialogTitle></VisuallyHidden>

        {/* Header - Compact */}
        <div className="flex items-center justify-between px-4 py-2.5 bg-red-600">
          <span className="text-sm font-medium text-white">{editingData ? t.union.relationship.dialog.editTitle : t.union.relationship.dialog.addTitle}</span>
          <button onClick={handleCancel} className="text-white/80 hover:text-white text-lg leading-none">&times;</button>
        </div>

        {/* Form - Compact */}
        <div className="p-3 space-y-2.5">
          <div className="grid grid-cols-2 gap-2.5">
            <div>
              <label className="text-xs text-gray-600 mb-1 block">
                {t.union.relationship.labels.relationCode} <span className="text-red-500">*</span>
              </label>
              <Combobox
                options={relationshipOptions}
                value={formData.relationshipId}
                onValueChange={(value) => setFormData({ ...formData, relationshipId: value })}
                placeholder={t.union.relationship.placeholders.select}
                compact
                inDialog
                width="w-full"
                className="h-[30px]"
              />
            </div>
            <div>
              <label className="text-xs text-gray-600 mb-1 block">
                {t.union.relationship.labels.relationName} <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={formData.relationshipName}
                onChange={(e) => setFormData({ ...formData, relationshipName: e.target.value })}
                className="w-full px-2.5 py-1.5 text-sm border border-gray-300 rounded transition-colors focus:outline-none focus:ring-1 focus:ring-red-300 focus:border-red-400"
                placeholder={t.union.relationship.placeholders.enterName}
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <div>
              <label className="text-xs text-gray-600 mb-1 block">{t.union.relationship.labels.birthday}</label>
              <input
                key={`birthday-${formData.isYear}`}
                type={formData.isYear ? 'text' : 'date'}
                value={formData.relationshipBirthday}
                onChange={(e) => setFormData({ ...formData, relationshipBirthday: e.target.value })}
                placeholder={formData.isYear ? t.union.relationship.placeholders.yyyy : ''}
                className="w-full px-2.5 py-1.5 text-sm border border-gray-300 rounded transition-colors focus:outline-none focus:ring-1 focus:ring-red-300 focus:border-red-400"
              />
            </div>
            <div>
              <label className="text-xs text-gray-600 mb-1 block">{t.union.relationship.labels.cardNo}</label>
              <input
                type="text"
                value={formData.homieId}
                onChange={(e) => setFormData({ ...formData, homieId: e.target.value })}
                className="w-full px-2.5 py-1.5 text-sm border border-gray-300 rounded transition-colors focus:outline-none focus:ring-1 focus:ring-red-300 focus:border-red-400"
                placeholder={t.union.relationship.placeholders.enterCardNo}
              />
            </div>
          </div>

          <div className="flex gap-4 pt-1">
            <div className="flex items-center gap-2">
              <Checkbox
                id="isYear"
                checked={formData.isYear}
                onCheckedChange={handleIsYearChange}
                className="data-[state=checked]:bg-red-600 data-[state=checked]:border-red-600"
              />
              <label htmlFor="isYear" className="text-xs text-gray-700 cursor-pointer select-none">{t.union.relationship.labels.onlyYear}</label>
            </div>
            <div className="flex items-center gap-2">
              <Checkbox
                id="isWork"
                checked={formData.isWork}
                onCheckedChange={(checked) => setFormData({ ...formData, isWork: checked as boolean })}
                className="data-[state=checked]:bg-red-600 data-[state=checked]:border-red-600"
              />
              <label htmlFor="isWork" className="text-xs text-gray-700 cursor-pointer select-none">{t.union.relationship.labels.isWorking}</label>
            </div>
          </div>
        </div>

        {/* Footer - Compact */}
        <div className="flex justify-end gap-2 px-3 py-2.5 bg-gray-50 border-t">
          <Button
            variant="ghost"
            size="sm"
            onClick={handleCancel}
            disabled={mutation.isPending}
            className="h-7 px-3 text-xs"
          >
            {t.union.common.cancel}
          </Button>
          <Button
            size="sm"
            onClick={handleSubmit}
            disabled={mutation.isPending}
            className={`h-7 px-3 text-xs !text-white ${mutation.isPending ? '!bg-red-700' : '!bg-red-600 hover:!bg-red-700'}`}
          >
            {mutation.isPending ? t.union.common.processing : editingData ? t.union.common.update : t.union.common.add}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}
