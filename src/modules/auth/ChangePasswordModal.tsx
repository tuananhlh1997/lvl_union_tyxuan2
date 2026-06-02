import { useState, useEffect } from 'react'
import { Modal, Form, Input, Button, App } from 'antd'
import { useLanguage } from '@/shared/i18n/useLanguage'
import { LockOutlined, UserOutlined } from '@ant-design/icons'

interface ChangePasswordModalProps {
  isOpen: boolean
  onClose: () => void
  onSuccess: () => void
  loginUserInputRef?: React.RefObject<any>
}

export default function ChangePasswordModal({ isOpen, onClose, onSuccess, loginUserInputRef }: ChangePasswordModalProps) {
  const { t } = useLanguage()
  const { message } = App.useApp()
  const [loading, setLoading] = useState(false)
  const [form] = Form.useForm()

  useEffect(() => {
    if (isOpen) {
      form.resetFields()
    }
  }, [isOpen, form])

  const handleSubmit = async () => {
    try {
      const values = await form.validateFields()
      setLoading(true)
      
      // await changePasswordApi(values)
      // Giả lập thành công vì API chưa có hoặc đang comment
      setTimeout(() => {
        setLoading(false)
        onSuccess()
        onClose()
      }, 500)
      
    } catch (err: any) {
      const errorMsg = err.response?.data?.messageVi || t.auth.changePasswordFailed
      message.error(errorMsg)
      setLoading(false)
    }
  }

  return (
    <Modal
      title={<span className="text-lg font-bold text-blue-700">{t.auth.changePassword}</span>}
      open={isOpen}
      onCancel={() => {
        onClose()
        loginUserInputRef?.current?.focus()
      }}
      footer={[
        <Button key="cancel" onClick={() => {
          onClose()
          loginUserInputRef?.current?.focus()
        }}>
          {t.auth.cancel}
        </Button>,
        <Button key="submit" type="primary" loading={loading} onClick={handleSubmit}>
          {t.auth.changePassword}
        </Button>
      ]}
      width={400}
      centered
      styles={{
        header: { borderBottom: '1px solid #e0f2fe' },
        body: { padding: '20px' }
      }}
    >
      <Form
        form={form}
        layout="vertical"
        className="mt-4"
        requiredMark={false}
      >
        <Form.Item
          label={t.auth.username}
          name="userId"
          rules={[{ required: true, message: t.auth.emptyUsername }]}
        >
          <Input 
            prefix={<UserOutlined className="text-gray-400" />} 
            placeholder={t.auth.usernamePlaceholder} 
          />
        </Form.Item>

        <Form.Item
          label={t.auth.currentPassword}
          name="currentPassword"
          rules={[{ required: true, message: t.auth.emptyPassword }]}
        >
          <Input.Password 
            prefix={<LockOutlined className="text-gray-400" />} 
            placeholder={t.auth.passwordPlaceholder} 
          />
        </Form.Item>

        <Form.Item
          label={t.auth.newPassword}
          name="newPassword"
          rules={[{ required: true, message: t.auth.fillAllFields }]}
        >
          <Input.Password 
            prefix={<LockOutlined className="text-gray-400" />} 
            placeholder={t.auth.passwordPlaceholder} 
          />
        </Form.Item>
      </Form>
    </Modal>
  )
}
