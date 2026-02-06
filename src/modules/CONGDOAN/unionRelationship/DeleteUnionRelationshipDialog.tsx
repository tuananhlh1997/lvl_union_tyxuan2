import { useMutation, useQuery } from '@tanstack/react-query'
import { deleteUnionRelationshipApi, getPersonRelationshipTypesApi, type UnionRelationship } from './api'
import { toast } from '@/components/ui/use-toast'
import { Button } from '@/components/ui/button'
import { useLanguage } from '@/shared/i18n/useLanguage'
import { Dialog, DialogContent, VisuallyHidden, DialogTitle } from '@/components/ui/dialog'

interface Props {
  open: boolean
  onOpenChange: (open: boolean) => void
  onSuccess: () => void
  data: UnionRelationship | null
  personSerialKey: string
}

export default function DeleteUnionRelationshipDialog({ open, onOpenChange, onSuccess, data, personSerialKey }: Props) {
  const { t } = useLanguage()
  const { data: relationshipTypes = [] } = useQuery({
    queryKey: ['personRelationshipTypes'],
    queryFn: async () => {
      const response = await getPersonRelationshipTypesApi()
      return response.data.data || []
    },
    staleTime: 1000 * 60 * 60,
  })

  const getRelationshipId = (name: string): string => {
    const found = relationshipTypes.find(t => t.person_Relationship_Name === name)
    return found?.person_Relationship_ID || name
  }

  const mutation = useMutation({
    mutationFn: async () => {
      if (!data) return
      const relationshipId = getRelationshipId(data.person_Relationship_Name)
      await deleteUnionRelationshipApi(
        personSerialKey,
        relationshipId,
        data.relationship_STT
      )
    },
    onSuccess: () => {
      toast({
        title: t.union.common.success,
        description: t.union.relationship.messages.deleteSuccess,
        variant: 'success',
      })
      onOpenChange(false)
      onSuccess()
    },
    onError: (error: any) => {
      const message = error?.response?.data?.messageVi || error?.response?.data?.message || t.union.relationship.messages.deleteFailed
      toast({
        title: t.union.common.error,
        description: message,
        variant: 'destructive',
      })
    },
  })

  if (!data) return null

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[280px] p-0 gap-0 border-0 shadow-lg rounded-lg overflow-hidden" aria-describedby={undefined}>
        <VisuallyHidden><DialogTitle>{t.union.common.confirmDelete}</DialogTitle></VisuallyHidden>
        {/* Content - Compact */}
        <div className="p-4 text-center">
          <h3 className="text-sm font-semibold text-gray-800 mb-1">{t.union.common.confirmDelete}</h3>
          <p className="text-xs text-gray-500">{t.union.relationship.dialog.deleteConfirm}</p>
          <p className="text-sm font-medium text-red-600 mt-2">"{data.relationship_Name}"</p>
        </div>

        {/* Actions - Compact */}
        <div className="flex gap-2 px-4 pb-4">
          <Button
            variant="outline"
            size="sm"
            onClick={() => onOpenChange(false)}
            disabled={mutation.isPending}
            className="flex-1 h-8 text-xs"
          >
            {t.union.common.cancel}
          </Button>
          <Button
            size="sm"
            onClick={() => mutation.mutate()}
            disabled={mutation.isPending}
            className="flex-1 h-8 text-xs !bg-red-500 hover:!bg-red-600 !text-white"
          >
            {mutation.isPending ? t.union.common.deleting : t.union.common.delete}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}
