import React from 'react'
import { Drawer, Button, Space } from 'antd'
import { X } from 'lucide-react'

const THEME_COLOR = '#1677ff'

export interface CDDrawerProps {
  open: boolean
  onClose: () => void
  title: React.ReactNode
  /** Info row dưới tiêu đề — dùng để hiện tóm tắt nhân viên */
  subtitle?: React.ReactNode
  width?: number
  destroyOnClose?: boolean
  cancelText?: string
  submitText?: string
  loading?: boolean
  submitDisabled?: boolean
  onSubmit?: () => void
  hideFooter?: boolean
  hideSubmit?: boolean
  extraFooter?: React.ReactNode
  children: React.ReactNode
}

export default function CDDrawer({
  open,
  onClose,
  title,
  subtitle,
  width = 520,
  destroyOnClose = true,
  cancelText = 'Hủy',
  submitText = 'Xác nhận',
  loading = false,
  submitDisabled = false,
  onSubmit,
  hideFooter = false,
  hideSubmit = false,
  extraFooter,
  children,
}: CDDrawerProps) {
  return (
    <Drawer
      open={open}
      onClose={onClose}
      width={width}
      destroyOnClose={destroyOnClose}
      closeIcon={null}
      title={
        <div>
          <div className="flex items-center justify-between">
            {typeof title === 'string' ? (
              <span className="text-[15px] font-bold text-gray-800">{title}</span>
            ) : (
              title
            )}
            <button
              onClick={onClose}
              className="w-7 h-7 flex items-center justify-center rounded-md text-gray-400 hover:text-gray-600 hover:bg-gray-100 transition-colors"
            >
              <X size={16} />
            </button>
          </div>
          {subtitle && (
            <div className="mt-2.5 pt-2.5 border-t border-gray-100">
              {subtitle}
            </div>
          )}
        </div>
      }
      footer={
        hideFooter ? null : (
          <div className="flex items-center justify-between px-5 py-3.5 border-t border-gray-100 bg-white">
            <div>{extraFooter}</div>
            <Space size={10}>
              <Button
                onClick={onClose}
                disabled={loading}
                className="h-9 px-5 text-[13px]"
              >
                {cancelText}
              </Button>
              {!hideSubmit && (
                <Button
                  type="primary"
                  onClick={onSubmit}
                  loading={loading}
                  disabled={submitDisabled}
                  className="h-9 px-6 text-[13px] font-semibold"
                  style={{
                    background: submitDisabled ? undefined : THEME_COLOR,
                    borderColor: submitDisabled ? undefined : THEME_COLOR,
                  }}
                >
                  {submitText}
                </Button>
              )}
            </Space>
          </div>
        )
      }
      styles={{
        header: {
          borderBottom: '1px solid #f0f0f0',
          padding: '16px 20px',
          paddingBottom: subtitle ? '16px' : '16px',
        },
        body: { padding: '20px', backgroundColor: '#fff' },
        footer: { padding: 0 },
      }}
    >
      <div className="cd-drawer-content">
        {children}
      </div>

      <style>{`
        .cd-drawer-content .ant-form-item { margin-bottom: 16px; }
        .cd-drawer-content .ant-form-item-label { padding-bottom: 3px !important; }
        .cd-drawer-content .ant-form-item-label > label {
          font-size: 12px !important;
          font-weight: 500 !important;
          color: #374151 !important;
        }
        .cd-drawer-content .ant-input,
        .cd-drawer-content .ant-picker {
          border-radius: 6px;
        }
        .ant-input-number .ant-input-number-input {
          border: none !important;
          box-shadow: none !important;
          outline: none !important;
        }
      `}</style>
    </Drawer>
  )
}
