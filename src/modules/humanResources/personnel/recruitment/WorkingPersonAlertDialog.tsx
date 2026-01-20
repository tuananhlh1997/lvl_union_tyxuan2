import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { AlertTriangle, User, Building2, Calendar } from 'lucide-react'

interface WorkingPersonData {
  person_ID: string
  person_Name: string
  department_Current: string
  date_Come_In: string
}

interface WorkingPersonAlertDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  data: WorkingPersonData | null
  onContinue: () => void
}

export default function WorkingPersonAlertDialog({ open, onOpenChange, data, onContinue }: WorkingPersonAlertDialogProps) {
  if (!data) return null

  const fields = [
    { label: 'Mã', value: data.person_ID, icon: User },
    { label: 'Tên', value: data.person_Name, icon: User },
    { label: 'Phòng ban', value: data.department_Current, icon: Building2 },
    { label: 'Ngày vào', value: data.date_Come_In ? new Date(data.date_Come_In).toLocaleDateString('vi-VN') : 'N/A', icon: Calendar }
  ]

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-sm p-0 gap-0 overflow-hidden z-[10001]">
        <DialogHeader className="bg-gradient-to-r from-orange-500 to-orange-600 px-3 py-2 text-white">
          <DialogTitle className="text-sm font-semibold flex items-center gap-2">
            <AlertTriangle className="w-4 h-4" />
            Nhân sự đang làm việc
          </DialogTitle>
        </DialogHeader>
        
        <div className="px-3 py-3">
          <div className="bg-orange-50 border border-orange-100 rounded-lg overflow-hidden">
            {fields.map(({ label, value, icon: Icon }, index) => (
              <div 
                key={label} 
                className={`flex items-center gap-2 px-2.5 py-1.5 ${index !== fields.length - 1 ? 'border-b border-orange-100' : ''}`}
              >
                <Icon className="w-3.5 h-3.5 text-orange-500 flex-shrink-0" />
                <span className="text-xs text-gray-500 w-16 flex-shrink-0">{label}</span>
                <span className="text-xs font-medium text-gray-900 flex-1 text-right truncate">{value}</span>
              </div>
            ))}
          </div>
        </div>

        <DialogFooter className="px-3 pb-3 pt-0 flex-row gap-2 justify-end">
          <Button 
            variant="outline" 
            size="sm" 
            onClick={() => onOpenChange(false)} 
            className="h-7 px-3 text-xs"
          >
            Hủy
          </Button>
          <Button 
            size="sm" 
            onClick={onContinue} 
            className="bg-orange-600 hover:bg-orange-700 h-7 px-3 text-xs"
          >
            Tiếp tục
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
