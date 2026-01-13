import { useState, useEffect, useRef } from 'react'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog'
import { useLanguage } from '@/shared/i18n/useLanguage'

interface ChangePasswordModalProps {
  isOpen: boolean
  onClose: () => void
  onSuccess: () => void
  loginUserInputRef?: React.RefObject<HTMLInputElement | null>
}

export default function ChangePasswordModal({ isOpen, onClose, onSuccess, loginUserInputRef }: ChangePasswordModalProps) {
  const { t } = useLanguage()
  const [data, setData] = useState({
    user_ID: '',
    currentPassword: '',
    newPassword: '',
  })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const userInputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (isOpen) {
      setData({ user_ID: '', currentPassword: '', newPassword: '' })
      setError('')
      userInputRef.current?.focus()
    }
  }, [isOpen])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')

    if (!data.user_ID || !data.currentPassword || !data.newPassword) {
      setError(t.auth.fillAllFields)
      return
    }

    setLoading(true)
    try {
      // await changePasswordApi(data)
      setData({ user_ID: '', currentPassword: '', newPassword: '' })
      onSuccess()
      onClose()
    } catch (err: any) {
      setError(err.response?.data?.messageVi || t.auth.changePasswordFailed)
    } finally {
      setLoading(false)
    }
  }

  return (
    <Dialog open={isOpen}>
      <DialogContent 
        className="sm:max-w-sm p-4"
        onEscapeKeyDown={() => onClose()}
      >
        <DialogHeader className="pb-2">
          <DialogTitle className="text-lg font-bold">{t.auth.changePassword}</DialogTitle>
        </DialogHeader>

        {error && (
          <div className="p-2 border rounded text-xs bg-red-50 border-red-200 text-red-700">
            {error}
          </div>
        )}

        <div className="space-y-2.5">
          <div>
            <label className="text-sm font-medium block mb-1.5 text-gray-700">
              {t.auth.username}
            </label>
            <Input
              ref={userInputRef}
              type="text"
              placeholder={t.auth.usernamePlaceholder}
              value={data.user_ID}
              onChange={(e) => setData({ ...data, user_ID: e.target.value })}
              className="w-full px-2.5 py-2 text-sm bg-white border-gray-300 text-gray-900"
            />
          </div>

          <div>
            <label className="text-sm font-medium block mb-1.5 text-gray-700">
              {t.auth.currentPassword}
            </label>
            <Input
              type="password"
              placeholder={t.auth.passwordPlaceholder}
              value={data.currentPassword}
              onChange={(e) => setData({ ...data, currentPassword: e.target.value })}
              className="w-full px-2.5 py-2 text-sm bg-white border-gray-300 text-gray-900"
            />
          </div>

          <div>
            <label className="text-sm font-medium block mb-1.5 text-gray-700">
              {t.auth.newPassword}
            </label>
            <Input
              type="password"
              placeholder={t.auth.passwordPlaceholder}
              value={data.newPassword}
              onChange={(e) => setData({ ...data, newPassword: e.target.value })}
              className="w-full px-2.5 py-2 text-sm bg-white border-gray-300 text-gray-900"
            />
          </div>
        </div>

        <DialogFooter className="gap-2 pt-4">
          <Button 
            variant="outline" 
            size="sm" 
            onClick={() => {
              onClose()
              loginUserInputRef?.current?.focus()
            }}
          >
            {t.auth.cancel}
          </Button>
          <Button 
            size="sm" 
            onClick={handleSubmit} 
            disabled={loading} 
            className="!bg-blue-600 hover:!bg-blue-700 !text-white"
          >
            {loading ? 'Đang xử lý...' : t.auth.changePassword}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
