import { useState, useRef, useEffect } from 'react'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import ChangePasswordModal from './ChangePasswordModal'
import { useLanguage } from '@/shared/i18n/useLanguage'
import { APP_VERSION } from '@/config/appVersion'

import { useAuthStore } from './authStore'
import { useAuth } from './hooks'

export default function LoginPage() {
  const setAuth = useAuthStore((s) => s.setAuth)
  const { language, changeLanguage, t } = useLanguage()
  const { login, isLoggingIn, loginError } = useAuth()
  const [loading, setLoading] = useState(false)
  const [user_ID, setUser_ID] = useState('')
  const [password, setPassword] = useState('')
  const [rememberMe, setRememberMe] = useState(false)
  const [error, setError] = useState('')
  const [showChangePassword, setShowChangePassword] = useState(false)
  const userInputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    const saved = localStorage.getItem('rememberMe')
    if (saved) {
      setUser_ID(saved)
      setRememberMe(true)
    }
    userInputRef.current?.focus()
  }, [])

  useEffect(() => {
    if (error) {
      const timer = setTimeout(() => setError(''), 2000)
      return () => clearTimeout(timer)
    }
  }, [error])

  useEffect(() => {
    if (loginError) {
      const isNetworkError = !loginError.response
      let errorMsg = t.auth.loginError
      
      if (isNetworkError) {
        errorMsg = t.auth.networkError
      } else if (loginError.response?.status >= 500) {
        errorMsg = t.auth.serverError
      } else {
        errorMsg = loginError.response?.data?.messageVi || loginError.response?.data?.message || loginError.message || t.auth.loginError
      }
      setError(errorMsg)
    }
  }, [loginError, t.auth.loginError, t.auth.networkError, t.auth.serverError])

const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')

    if (!user_ID.trim()) {
      setError(t.auth.emptyUsername)
      return
    }

    if (!password) {
      setError(t.auth.emptyPassword)
      return
    }

    try {
      setLoading(true)
      
      await login({ user_ID, password })

      if (rememberMe) {
        localStorage.setItem('rememberMe', user_ID)
      } else {
        localStorage.removeItem('rememberMe')
      }

      window.location.href = '/loading'
    } catch (err: any) {
      const isNetworkError = !err.response
      let errorMsg = t.auth.loginError
      
      if (isNetworkError) {
        errorMsg = t.auth.networkError
      } else if (err.response?.status >= 500) {
        errorMsg = t.auth.serverError
      } else {
        errorMsg = err.response?.data?.messageVi || err.response?.data?.message || err.message || t.auth.loginError
      }
      setError(errorMsg)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-4 relative overflow-hidden bg-gradient-to-br from-blue-50 via-white to-indigo-50">
      <div className="absolute top-0 right-0 w-96 h-96 bg-blue-100 rounded-full mix-blend-multiply filter blur-3xl opacity-20"></div>
      <div className="absolute bottom-0 left-0 w-96 h-96 bg-indigo-100 rounded-full mix-blend-multiply filter blur-3xl opacity-20"></div>

      {/* Version Info */}
      <div className="absolute bottom-2 right-4 text-xs text-gray-400 z-10">
        {APP_VERSION.fullText}
      </div>

      <div className="w-full max-w-3xl relative z-10">
        <div className="flex rounded-2xl shadow-xl overflow-hidden bg-white">
          <div className="w-full lg:w-1/2 p-6 lg:p-8 relative">
            <div className="hidden lg:block absolute right-0 top-1/4 bottom-1/4 w-px border-r border-gray-200"></div>
            
            <div className="mb-6 flex items-center justify-between">
              <h1 className="text-2xl font-bold text-gray-900">{t.auth.title}</h1>
              
              <div className="flex gap-2 items-center">
                <button
                  onClick={() => changeLanguage('vi')}
                  className={`px-2 py-1 text-xs rounded transition-colors duration-300 ${language === 'vi'
                      ? 'bg-blue-600 text-white'
                      : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                    }`}
                >
                  VI
                </button>
                <button
                  onClick={() => changeLanguage('en')}
                  className={`px-2 py-1 text-xs rounded transition-colors duration-300 ${language === 'en'
                      ? 'bg-blue-600 text-white'
                      : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                    }`}
                >
                  EN
                </button>
              </div>
            </div>
            <p className="text-sm mb-6 text-gray-600">{t.auth.subtitle}</p>

            <form onSubmit={handleSubmit} className="space-y-3">
              <div>
                <label className="block text-xs font-medium mb-1 text-gray-700">
                  {t.auth.username}
                </label>
                <Input
                  ref={userInputRef}
                  autoComplete="off"
                  type="text"
                  placeholder={t.auth.usernamePlaceholder}
                  value={user_ID}
                  onChange={(e) => setUser_ID(e.target.value)}
                  className="w-full bg-white border-gray-300 text-gray-900"
                />
              </div>

              <div>
                <label className="block text-xs font-medium mb-1 text-gray-700">
                  {t.auth.password}
                </label>
                <Input
                  autoComplete="new-password"
                  type="password"
                  placeholder={t.auth.passwordPlaceholder}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full bg-white border-gray-300 text-gray-900"
                />
              </div>

              <div className="flex items-center justify-between text-xs">
                <label className="flex items-center">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    className="rounded border-gray-300 accent-blue-600 focus:outline-none focus:ring-0"
                  />
                  <span className="ml-1 text-gray-600">{t.auth.rememberMe}</span>
                </label>
                <button
                  type="button"
                  onClick={() => setShowChangePassword(true)}
                  className="text-blue-600 hover:text-blue-700"
                >
                  {t.auth.changePassword}
                </button>
              </div>

              <Button
                type="submit"
                disabled={loading}
                className="w-full !bg-blue-600 hover:!bg-blue-700 disabled:!bg-gray-400 h-9 text-sm !text-white"
              >
                {loading ? t.auth.logging : t.auth.login}
              </Button>
            </form>
          </div>

          <div
            className="hidden lg:block lg:w-1/2 bg-gray-200 bg-cover bg-center bg-no-repeat"
            style={{
              backgroundImage: `url('/bg.svg')`,
            }}
          ></div>
        </div>
      </div>

      {error && (
        <div className={`fixed top-4 right-4 px-4 py-2 rounded-lg shadow-lg text-sm z-50 text-white ${error.includes('thành công') ? 'bg-green-500' : 'bg-red-500'}`}>
          {error}
        </div>
      )}

      <ChangePasswordModal
        isOpen={showChangePassword}
        onClose={() => setShowChangePassword(false)}
        onSuccess={() => {
          setError(t.auth.changePasswordSuccess)
          setTimeout(() => setError(''), 3000)
        }}
        loginUserInputRef={userInputRef}
      />
    </div>
  )
}
