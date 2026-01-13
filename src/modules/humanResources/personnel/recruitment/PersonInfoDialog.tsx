import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'

interface PersonInfo {
  person_ID: string
  person_Name: string
  date_Come_In: string
  department_Current: string
}

interface PersonInfoDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  data: PersonInfo | null
}

export function PersonInfoDialog({ open, onOpenChange, data }: PersonInfoDialogProps) {
  if (!data) return null

  const formatDate = (d?: string) => {
    if (!d) return ''
    const date = new Date(d)
    return isNaN(date.getTime()) ? d : date.toLocaleDateString('vi-VN')
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-sm p-3">
        <DialogHeader className="pb-1">
          <DialogTitle className="text-base font-bold">Thông tin nhân sự</DialogTitle>
        </DialogHeader>

        <div className="space-y-2">
          <div>
            <label className="text-xs font-medium block mb-1 text-gray-700">Mã nhân sự</label>
            <div className="px-2 py-1.5 border border-gray-300 rounded text-xs bg-gray-50">{data.person_ID}</div>
          </div>
          <div>
            <label className="text-xs font-medium block mb-1 text-gray-700">Họ tên</label>
            <div className="px-2 py-1.5 border border-gray-300 rounded text-xs bg-gray-50">{data.person_Name}</div>
          </div>
          <div>
            <label className="text-xs font-medium block mb-1 text-gray-700">Ngày vào</label>
            <div className="px-2 py-1.5 border border-gray-300 rounded text-xs bg-gray-50">{formatDate(data.date_Come_In)}</div>
          </div>
          <div>
            <label className="text-xs font-medium block mb-1 text-gray-700">Phòng ban</label>
            <div className="px-2 py-1.5 border border-gray-300 rounded text-xs bg-gray-50">{data.department_Current}</div>
          </div>
        </div>

        <DialogFooter className="gap-2 pt-2">
          <Button variant="outline" size="sm" onClick={() => onOpenChange(false)} className="!h-8 !text-xs">
            Đóng
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
