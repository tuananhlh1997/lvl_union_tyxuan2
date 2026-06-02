import React, { useState, useRef, useEffect, memo, lazy, Suspense } from 'react'
import { useSearchParams, useNavigate } from 'react-router-dom'
import { Form, Input, Button, Checkbox, App, Typography, Card, Space, Spin, Dropdown, Tooltip } from 'antd'
import { UserOutlined, LockOutlined, ArrowRightOutlined } from '@ant-design/icons'
const ChangePasswordModal = lazy(() => import('./ChangePasswordModal'))
import { useLanguage } from '@/shared/i18n/useLanguage'
import { APP_VERSION } from '@/config/appVersion'
import { useAuthStore } from './authStore'
import { useAuth } from './hooks'
import cdLogoImage from '@/assets/images/cdlogo.png'
import './CDLoginPage.css'

const { Text } = Typography

const FlagIcon = memo(({ code, width = 20 }: { code: string; width?: number }) => {
  if (code === 'vi') {
    return (
      <svg width={width} viewBox="0 0 900 600" xmlns="http://www.w3.org/2000/svg">
        <rect fill="#da251d" width="900" height="600" />
        <polygon fill="#ffcd00" points="450,113 487,226 606,226 510,296 547,409 450,339 353,409 390,296 294,226 413,226" />
      </svg>
    )
  }
  return (
    <svg width={width} viewBox="0 0 64 32" xmlns="http://www.w3.org/2000/svg">
      <path fill="#012169" d="M0 0h64v32H0z" />
      <path stroke="#FFF" strokeWidth="6.4" d="M0 0l64 32M64 0L0 32" />
      <path stroke="#C8102E" strokeWidth="4.2" d="M0 0l64 32M64 0L0 32" />
      <path stroke="#FFF" strokeWidth="10.6" d="M32 0v32M0 16h64" />
      <path stroke="#C8102E" strokeWidth="6.4" d="M32 0v32M0 16h64" />
    </svg>
  )
})

export default function CDLoginPage() {
  const setSystemType = useAuthStore((s) => s.setSystemType)
  const setIsAutoLogin = useAuthStore((s) => s.setIsAutoLogin)
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated)
  const { language, changeLanguage, t } = useLanguage()
  const { login, isLoggingIn, loginError } = useAuth()
  const { message } = App.useApp()
  const navigate = useNavigate()

  const [loading, setLoading] = useState(false)
  const [showChangePassword, setShowChangePassword] = useState(false)
  const [isSignUpMode, setIsSignUpMode] = useState(false)
  const [searchParams] = useSearchParams()
  const lastProcessedId = useRef<string | null>(null)
  const [form] = Form.useForm()

  const [isProcessingAutoLogin, setIsProcessingAutoLogin] = useState(() => {
    return !!new URLSearchParams(window.location.search).get('ID')
  })

  useEffect(() => {
    const idParam = searchParams.get('ID')
    if (idParam && lastProcessedId.current !== idParam) {
      lastProcessedId.current = idParam
      setIsProcessingAutoLogin(true)

      const performAutoLogin = async () => {
        try {
          const decoded = atob(idParam)
          const json = JSON.parse(decoded)

          if (json.userid && json.password) {
            form.setFieldsValue({ userId: json.userid, password: json.password })
            await login({ userId: json.userid, password: json.password })
            await setSystemType('CD')
            setIsAutoLogin(true)
            changeLanguage('en')
            sessionStorage.setItem('hr_session_active', 'true')
            message.success(t.auth.loginSuccess)
            navigate('/home', { replace: true })
          } else {
            message.error(t.auth.dataError)
            setIsProcessingAutoLogin(false)
          }
        } catch (e) {
          setIsProcessingAutoLogin(false)
          message.error(t.auth.error)
        }
      }
      performAutoLogin()
    } else if (!idParam) {
      setIsProcessingAutoLogin(false)
    }
  }, [searchParams, login, setSystemType, form, changeLanguage, setIsAutoLogin, message])

  useEffect(() => {
    if (isAuthenticated && !isProcessingAutoLogin && !searchParams.get('ID')) {
      navigate('/home', { replace: true })
    }
  }, [isAuthenticated, isProcessingAutoLogin, searchParams, navigate])

  useEffect(() => {
    const saved = localStorage.getItem('rememberMeCD')
    if (saved) {
      form.setFieldsValue({ userId: saved, rememberMe: true })
    }
  }, [form])

  useEffect(() => {
    if (loginError) {
      message.error(loginError.response?.data?.messageVi || loginError.response?.data?.message || t.auth.loginError)
      setIsProcessingAutoLogin(false)
    }
  }, [loginError, t.auth.loginError, message])

  const onFinish = async (values: any) => {
    try {
      setLoading(true)
      await login({ userId: values.userId, password: values.password })
      await setSystemType('CD')

      if (values.rememberMe) {
        localStorage.setItem('rememberMeCD', values.userId)
      } else {
        localStorage.removeItem('rememberMeCD')
      }

      sessionStorage.setItem('hr_session_active', 'true')
      message.success(t.auth.loginSuccess)

      navigate('/home', { replace: true })
    } catch (err: any) {
      message.error(err.response?.data?.messageVi || err.response?.data?.message || t.auth.loginError)
    } finally {
      setLoading(false)
    }
  }

  const toggleMode = () => setIsSignUpMode(!isSignUpMode)

  if (isProcessingAutoLogin) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-white">
        <div className="flex flex-col items-center gap-2">
          <Spin size="large" />
          <Text type="secondary">{t.auth.autoLogin}</Text>
        </div>
      </div>
    )
  }

  return (
    <div className="login-page-wrapper">
      <div className="login-lang-switcher">
        <Tooltip title={language === 'vi' ? t.auth.languageEn : t.auth.languageVi}>
          <div
            onClick={() => changeLanguage(language === 'vi' ? 'en' : 'vi')}
            className="flex items-center cursor-pointer p-2 rounded-lg hover:bg-white/20 transition-all duration-200 backdrop-blur-sm"
          >
            <FlagIcon code={language} width={24} />
          </div>
        </Tooltip>
      </div>

      <div className={`login-container ${isSignUpMode ? 'sign-up-mode' : ''}`}>
        <div className="forms-container">
          <div className="signin-signup">

            {/* SIGN IN FORM */}
            <Card className="sign-in-form auth-panel-wrapper shadow-2xl border-none">
              <Form
                form={form}
                layout="vertical"
                onFinish={onFinish}
                className="w-full"
                requiredMark={false}
              >
                <div className="mb-4">
                  <h2 className="text-2xl font-bold text-gray-800 mb-1">{t.auth.cdSystemTitle}</h2>
                  <p className="text-gray-500 text-sm">{t.auth.subtitle}</p>
                </div>

                <Form.Item
                  label={<Text strong className="text-[11px] uppercase tracking-wider text-gray-600">{t.auth.username}</Text>}
                  name="userId"
                  rules={[{ required: true, message: t.auth.emptyUsername }]}
                  className="mb-4"
                >
                  <Input
                    prefix={<UserOutlined className="text-gray-400" />}
                    placeholder={t.auth.usernamePlaceholder}
                    className="h-11 rounded-lg"
                  />
                </Form.Item>

                <Form.Item
                  label={<Text strong className="text-[11px] uppercase tracking-wider text-gray-600">{t.auth.password}</Text>}
                  name="password"
                  rules={[{ required: true, message: t.auth.emptyPassword }]}
                  className="mb-4"
                >
                  <Input.Password
                    prefix={<LockOutlined className="text-gray-400" />}
                    placeholder={t.auth.passwordPlaceholder}
                    className="h-11 rounded-lg"
                  />
                </Form.Item>

                <div className="flex items-center justify-between mb-4">
                  <Form.Item name="rememberMe" valuePropName="checked" noStyle>
                    <Checkbox className="text-xs">{t.auth.rememberMe}</Checkbox>
                  </Form.Item>
                  <Button type="link" onClick={() => setShowChangePassword(true)} className="p-0 h-auto text-xs text-blue-600 hover:text-blue-700">
                    {t.auth.changePassword}
                  </Button>
                </div>

                <Button
                  type="primary"
                  htmlType="submit"
                  size="large"
                  loading={loading}
                  block
                  icon={<ArrowRightOutlined />}
                  iconPosition="end"
                  className="h-11 rounded-lg bg-blue-600 border-blue-600 hover:!bg-blue-700 hover:!border-blue-700 font-bold uppercase tracking-widest text-xs"
                >
                  {loading ? t.auth.logging : t.auth.login}
                </Button>
              </Form>
            </Card>

            {/* INFO PANEL (REPLACES SIGN UP) */}
            <Card className="sign-up-form auth-panel-wrapper shadow-2xl border-none text-center">
              <div className="mb-6">
                <h2 className="text-2xl font-bold text-gray-800 mb-2">{t.auth.itSupportTitle}</h2>
                <p className="text-gray-500 text-sm">{t.auth.itSupportDesc}</p>
              </div>

              <div className="w-full p-4 bg-blue-50 rounded-xl border border-blue-100 flex flex-col items-center mb-6">
                <h4 className="text-[10px] font-bold text-blue-700 uppercase tracking-widest mb-3">{t.auth.contactInfo}</h4>
                <p className="text-sm text-gray-600 mb-1">{t.auth.hotline}: <span className="font-bold text-gray-900">354</span></p>
              </div>

              <Button
                type="primary"
                size="large"
                block
                onClick={toggleMode}
                className="h-11 rounded-lg bg-blue-600 border-blue-600 hover:!bg-blue-700 hover:!border-blue-700 font-bold uppercase tracking-widest text-xs"
              >
                {t.auth.backToLogin}
              </Button>
            </Card>

          </div>
        </div>

        <div className="login-panels-container">
          <div className="login-panel left-panel">
            <div className="content">
              <div className="flex items-center gap-3 justify-center mb-6">
                <img
                  src={cdLogoImage}
                  alt="CD Logo"
                  style={{ width: 40, height: 40, objectFit: 'contain' }}
                />
                <span className="text-white text-sm font-bold tracking-[0.2em] uppercase">{t.auth.companyName}</span>
              </div>
              <h3 className="text-white font-bold">{t.home.welcomeMessage}</h3>
              <p className="text-white opacity-80">{t.home.cdSystemName}</p>
              <button className="btn-transparent" onClick={toggleMode}>
                {t.auth.support}
              </button>
            </div>
          </div>

          <div className="login-panel right-panel">
            <div className="content">
              <h3 className="text-white font-bold">{t.auth.needHelp}</h3>
              <p className="text-white opacity-80">{t.auth.helpDesc}</p>
              <button className="btn-transparent" onClick={toggleMode}>
                {t.auth.login}
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="fixed bottom-4 left-0 right-0 text-center pointer-events-none">
        <Text className="text-[10px] text-gray-400 opacity-50">{APP_VERSION.fullText}</Text>
      </div>

      <Suspense fallback={null}>
        <ChangePasswordModal
          isOpen={showChangePassword}
          onClose={() => setShowChangePassword(false)}
          onSuccess={() => {
            message.success(t.auth.changePasswordSuccess)
          }}
        />
      </Suspense>
    </div>
  )
}
