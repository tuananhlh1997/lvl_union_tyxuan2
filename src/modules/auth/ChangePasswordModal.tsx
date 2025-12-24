import { useState, useEffect, useRef } from 'react'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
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

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-lg shadow-xl max-w-md w-full p-6">
        <h2 className="text-xl font-bold text-gray-900 mb-4">{t.auth.changePassword}</h2>

        {error && (
          <div className="mb-3 p-2 bg-red-50 border border-red-200 text-red-700 rounded text-xs">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-3">
          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">
              {t.auth.username}
            </label>
            <Input
              ref={userInputRef}
              type="text"
              placeholder={t.auth.usernamePlaceholder}
              value={data.user_ID}
              onChange={(e) => setData({ ...data, user_ID: e.target.value })}
              className="w-full"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">
              {t.auth.currentPassword}
            </label>
            <Input
              type="password"
              placeholder={t.auth.passwordPlaceholder}
              value={data.currentPassword}
              onChange={(e) => setData({ ...data, currentPassword: e.target.value })}
              className="w-full"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">
              {t.auth.newPassword}
            </label>
            <Input
              type="password"
              placeholder={t.auth.passwordPlaceholder}
              value={data.newPassword}
              onChange={(e) => setData({ ...data, newPassword: e.target.value })}
              className="w-full"
            />
          </div>

          <div className="flex gap-2 pt-2">
            <Button
              type="submit"
              disabled={loading}
              className="flex-1 bg-blue-600 hover:bg-blue-700 h-9 text-sm text-white"
            >
              {loading ? 'Đang xử lý...' : t.auth.changePassword}
            </Button>
            <Button
              type="button"
              onClick={() => {
                onClose()
                loginUserInputRef?.current?.focus()
              }}
              className="flex-1 bg-gray-300 hover:bg-gray-400 h-9 text-sm text-gray-800"
            >
              {t.auth.cancel}
            </Button>
          </div>
        </form>
      </div>
    </div>
  )
}
