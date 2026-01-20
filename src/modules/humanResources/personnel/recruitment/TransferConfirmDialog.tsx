import React from 'react'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog'
import type { Recruitment } from './api'

interface TransferConfirmDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onConfirm: () => void
  data: Recruitment[] | null
  isPending?: boolean
}

export default function TransferConfirmDialog({
  open,
  onOpenChange,
  onConfirm,
  data,
  isPending = false,
}: TransferConfirmDialogProps) {
  const count = data?.length || 0

  return (
    <Dialog open={open}>
      <DialogContent className="sm:max-w-md p-3" onEscapeKeyDown={() => onOpenChange(false)}>
        <DialogHeader className="pb-1">
          <DialogTitle className="text-base font-bold">Xác nhận chuyển hồ sơ</DialogTitle>
        </DialogHeader>
        <p className="text-sm text-gray-700 pb-2">
          Bạn có chắc chắn muốn chuyển {count} hồ sơ vào hệ thống nhân sự?
        </p>
        
        {data && data.length > 0 && (
          <div className="max-h-[250px] overflow-y-auto border rounded p-2 bg-gray-50">
            <div className="space-y-1.5">
              {data.map((item, index) => (
                <div key={item.id} className="text-sm flex gap-2 bg-white p-2 rounded">
                  <span className="font-medium text-gray-500">{index + 1}.</span>
                  <div className="flex-1">
                    <div className="font-medium">{item.hoTen}</div>
                    <div className="text-gray-500 text-xs">Mã HS: {item.id}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        <DialogFooter className="gap-2 pt-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => onOpenChange(false)}
            disabled={isPending}
            className="!h-8 !text-xs"
          >
            Hủy
          </Button>
          <Button
            size="sm"
            onClick={onConfirm}
            disabled={isPending}
            className="!h-8 !text-xs !bg-blue-600 hover:!bg-blue-700 !text-white"
          >
            {isPending ? 'Đang chuyển...' : 'Xác nhận'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
