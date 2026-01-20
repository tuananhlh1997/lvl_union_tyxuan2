import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog'
import { ShieldAlert } from 'lucide-react'

interface BlacklistAlertDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
}

export default function BlacklistAlertDialog({ open, onOpenChange }: BlacklistAlertDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-sm p-0 gap-0 overflow-hidden z-[10001]">
        <DialogHeader className="bg-gradient-to-r from-red-500 to-red-600 px-3 py-2 text-white">
          <DialogTitle className="text-sm font-semibold flex items-center gap-2">
            <ShieldAlert className="w-4 h-4" />
            Danh sách đen
          </DialogTitle>
        </DialogHeader>
        
        <div className="px-3 py-3">
          <div className="bg-red-50 border border-red-100 rounded-lg p-3">
            <p className="text-xs text-red-700 font-medium">
              Nhân sự này nằm trong danh sách đen. Không thể tiếp tục tuyển dụng.
            </p>
          </div>
        </div>

        <DialogFooter className="px-3 pb-3 pt-0 flex-row gap-2 justify-end">
          <Button 
            size="sm" 
            onClick={() => onOpenChange(false)} 
            className="bg-red-600 hover:bg-red-700 h-7 px-3 text-xs"
          >
            Đóng
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
