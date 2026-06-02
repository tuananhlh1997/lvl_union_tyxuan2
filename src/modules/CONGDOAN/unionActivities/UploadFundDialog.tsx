import { useMemo } from 'react'
import { useMutation } from '@tanstack/react-query'
import { Form, Input, Select, message, Upload as AntUpload, Row, Col } from 'antd'
import { uploadUnionFundApi } from './api'
import { useLanguage } from '@/shared/i18n/useLanguage'
import { FileText, Info } from 'lucide-react'
import CDDrawer from '../shared/CDDrawer'

interface UploadFundDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onSuccess: () => void
}

export default function UploadFundDialog({
  open,
  onOpenChange,
  onSuccess,
}: UploadFundDialogProps) {
  const { t } = useLanguage()
  const [form] = Form.useForm()

  const currentYear = new Date().getFullYear()
  const yearOptions = useMemo(() =>
    Array.from({ length: 10 }, (_, i) => {
      const y = currentYear - i
      return { value: y.toString(), label: y.toString() }
    }), [currentYear]
  )

  const mutation = useMutation({
    mutationFn: async (values: any) => {
      const { startYear, endYear, file, remark } = values
      if (!startYear || !endYear || !file?.[0]?.originFileObj) {
        throw new Error(t.auth.fillAllFields)
      }

      const fileObj = file[0].originFileObj
      const reader = new FileReader()
      const contentBase64 = await new Promise<string>((resolve) => {
        reader.onload = (e) => {
          const res = e.target?.result as string
          resolve(res.split(',')[1] || res)
        }
        reader.readAsDataURL(fileObj)
      })

      return uploadUnionFundApi({
        startYear,
        endYear,
        fileName: fileObj.name,
        fileContent: contentBase64,
        remark: remark || '',
      })
    },
    onSuccess: () => {
      message.success(t.union.common.addSuccess || 'Tải file thành công')
      handleCancel()
      onSuccess()
    },
    onError: (error: any) => {
      const msg = error?.response?.data?.messageVi || error?.response?.data?.message || t.union.common.actionFailed
      message.error(msg)
    },
  })

  const handleCancel = () => {
    form.resetFields()
    onOpenChange(false)
  }

  const handleSubmit = () => {
    form.validateFields().then((values) => {
      if (Number(values.startYear) > Number(values.endYear)) {
        message.error(t.union.list.messages.dateRangeError || 'Năm bắt đầu không thể lớn hơn năm kết thúc')
        return
      }
      mutation.mutate(values)
    })
  }

  return (
    <CDDrawer
      open={open}
      onClose={handleCancel}
      title={t.union.activities.fundTitle}
      cancelText={t.union.common.cancel}
      submitText={mutation.isPending ? t.union.common.processing : t.union.activities.buttons.uploadFile}
      loading={mutation.isPending}
      onSubmit={handleSubmit}
    >
      <Form
        form={form}
        layout="vertical"
        className="cd-drawer-form"
        requiredMark="optional"
      >
        <Row gutter={12}>
          <Col span={12}>
            <Form.Item
              label={<span className="text-[12px] font-semibold text-gray-600">{t.union.activities.columns.startYear}</span>}
              name="startYear"
              rules={[{ required: true, message: t.union.common.selectYear }]}
            >
              <Select options={yearOptions} placeholder={t.union.activities.columns.startYear} className="h-[36px]" />
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item
              label={<span className="text-[12px] font-semibold text-gray-600">{t.union.activities.columns.endYear}</span>}
              name="endYear"
              rules={[{ required: true, message: t.union.common.selectYear }]}
            >
              <Select options={yearOptions} placeholder={t.union.activities.columns.endYear} className="h-[36px]" />
            </Form.Item>
          </Col>
        </Row>

        <Form.Item
          label={<span className="text-[12px] font-semibold text-gray-600">{t.union.activities.columns.fileName} (PDF)</span>}
          name="file"
          valuePropName="fileList"
          getValueFromEvent={(e) => (Array.isArray(e) ? e : e?.fileList)}
          rules={[{ required: true, message: t.union.reward.labels.selectExcelFile.replace('Excel', 'PDF') }]}
        >
          <AntUpload.Dragger
            accept=".pdf"
            maxCount={1}
            beforeUpload={() => false}
            className="bg-slate-50 hover:bg-blue-50/30 border-dashed border-2 border-slate-200 hover:border-blue-300 transition-all py-6"
          >
            <div className="flex flex-col items-center gap-2">
              <div className="p-3 bg-white rounded-full shadow-sm border border-slate-100 text-blue-500">
                <FileText size={24} />
              </div>
              <div className="text-xs text-slate-500">
                <p className="font-medium text-slate-700">{t.union.reward.labels.selectExcelFile.replace('Excel', 'PDF')}</p>
                <p>{t.union.common.message} .pdf</p>
              </div>
            </div>
          </AntUpload.Dragger>
        </Form.Item>

        <Form.Item
          label={<span className="text-[12px] font-semibold text-gray-600">{t.union.activities.columns.remark}</span>}
          name="remark"
        >
          <Input.TextArea
            placeholder={t.enrollment.placeholders.enterNote}
            autoSize={{ minRows: 3, maxRows: 6 }}
            className="rounded-lg border-slate-200"
          />
        </Form.Item>

        <div className="mt-8 p-4 bg-sky-50 rounded-xl border border-sky-100 flex gap-3">
          <Info size={18} className="text-sky-500 shrink-0" />
          <div className="text-[11px] text-sky-700 leading-relaxed">
            <p className="font-bold mb-1">{t.union.common.message}:</p>
            <ul className="list-disc pl-4 space-y-1">
              <li>{t.union.list.messages.dateRangeError}</li>
              <li>{t.union.activities.columns.fileName} PDF.</li>
            </ul>
          </div>
        </div>
      </Form>
    </CDDrawer>
  )
}
