import { useState, useEffect } from 'react'
import { Form, Input, Button, App, Badge, Divider } from 'antd'
import { getUnionMemberDetailApi, createUnionMemberApi, getPersonDetailApi, type CreateUnionMemberPayload } from './api'
import { Upload, CheckCircle, Users } from 'lucide-react'
import { useLanguage } from '@/shared/i18n/useLanguage'
import CDDrawer from '../shared/CDDrawer'
import dayjs from 'dayjs'

interface BulkImportDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onSuccess: () => void
}

interface CardStatus {
  cardNumber: string
  status: 'pending' | 'enrolled' | 'not_found'
  personId?: string
  personName?: string
}

export default function BulkImportDialog({
  open,
  onOpenChange,
  onSuccess
}: BulkImportDialogProps) {
  const { t } = useLanguage()
  const { message } = App.useApp()
  const [form] = Form.useForm()

  const [cardInput, setCardInput] = useState('')
  const [cardStatuses, setCardStatuses] = useState<CardStatus[]>([])
  const [isChecking, setIsChecking] = useState(false)
  const [isEnrolling, setIsEnrolling] = useState(false)
  const [showForm, setShowForm] = useState(false)

  useEffect(() => {
    if (open) {
      setCardInput('')
      setCardStatuses([])
      setShowForm(false)
      form.setFieldsValue({
        dateJoinUnion: dayjs().format('YYYY-MM-DD'),
        positionUnion: 'Đoàn Viên'
      })
    }
  }, [open, form])

  const handleClose = () => {
    if (isEnrolling) return
    onOpenChange(false)
  }

  const handleCheckCards = async () => {
    const cards = cardInput
      .split('\n')
      .map(c => c.trim())
      .filter(c => c.length > 0)

    if (cards.length === 0) {
      message.warning(t.enrollment.bulk.inputAtLeastOne)
      return
    }

    setIsChecking(true)
    try {
      const statuses: CardStatus[] = []
      for (const card of cards) {
        try {
          const unionRes = await getUnionMemberDetailApi(card)
          const isAlreadyMember = unionRes.data?.success && unionRes.data?.data?.dateJoinUnion

          if (isAlreadyMember) {
            statuses.push({ cardNumber: card, status: 'enrolled' })
          } else {
            // Member exists in Union DB but has no dateJoinUnion, they are 'pending'
            if (unionRes.data?.data) {
              statuses.push({
                cardNumber: card,
                status: 'pending',
                personId: unionRes.data.data.personId,
                personName: unionRes.data.data.personName
              })
            } else {
              throw new Error("Not Found")
            }
          }
        } catch (error: any) {
          if (error.response?.status === 404 || error.message === "Not Found") {
            try {
              const hrResponse = await getPersonDetailApi(card)
              statuses.push({
                cardNumber: card,
                status: 'pending',
                personId: hrResponse.data.data.personId,
                personName: hrResponse.data.data.personName
              })
            } catch (hrError: any) {
              statuses.push({ cardNumber: card, status: 'not_found' })
            }
          } else {
            statuses.push({ cardNumber: card, status: 'not_found' })
          }
        }
      }
      setCardStatuses(statuses)
      setShowForm(true)
    } catch {
      message.error(t.enrollment.bulk.checkFailed)
    } finally {
      setIsChecking(false)
    }
  }

  const handleEnroll = async () => {
    let values;
    try {
      values = await form.validateFields()
    } catch (error) {
      return // Validation failed, UI will show errors automatically
    }

    const pendingCards = cardStatuses.filter(s => s.status === 'pending')

    if (pendingCards.length === 0) {
      message.warning(t.enrollment.bulk.noCardToEnroll)
      return
    }

    setIsEnrolling(true)
    let successCount = 0
    try {
      for (const card of pendingCards) {
        try {
          const payload: CreateUnionMemberPayload = {
            personSerialKey: card.cardNumber,
            decidedNumber: values.decidedNumber,
            dateJoinUnion: new Date(values.dateJoinUnion).toISOString().split('.')[0] + 'Z',
            remark: values.remark || '',
            positionUnion: values.positionUnion
          }
          await createUnionMemberApi(payload)
          successCount++
          setCardStatuses(prev => prev.map(s =>
            s.cardNumber === card.cardNumber ? { ...s, status: 'enrolled' } : s
          ))
        } catch { /* Continue */ }
      }

      if (successCount > 0) {
        message.success(
          t.enrollment.bulk.enrollSuccess
            .replace('{success}', String(successCount))
            .replace('{total}', String(pendingCards.length))
        )
        onSuccess()
        setTimeout(() => handleClose(), 1500)
      }
    } catch (error: any) {
      message.error(error.response?.data?.messageVi || t.enrollment.messages.enrollFailed)
    } finally {
      setIsEnrolling(false)
    }
  }

  const pendingCount = cardStatuses.filter(s => s.status === 'pending').length
  const enrolledCount = cardStatuses.filter(s => s.status === 'enrolled').length
  const notFoundCount = cardStatuses.filter(s => s.status === 'not_found').length

  const THEME_COLOR = '#1677ff'

  return (
    <CDDrawer
      open={open}
      onClose={handleClose}
      title={t.enrollment.bulk.importTitle}
      width={480}
      cancelText={t.enrollment.buttons.cancel}
      submitText={isEnrolling ? 'Đang xử lý...' : `${t.enrollment.buttons.enroll} (${pendingCount})`}
      loading={isEnrolling}
      submitDisabled={pendingCount === 0 || isEnrolling}
      onSubmit={handleEnroll}
    >
      {/* Input Section */}
      <div className="mb-6">
        <span className="text-[12px] font-semibold text-gray-600 mb-2 block uppercase tracking-wider">
          {t.enrollment.bulk.inputCardLabel}
        </span>
        <Input.TextArea
          value={cardInput}
          onChange={(e) => setCardInput(e.target.value)}
          placeholder={t.enrollment.placeholders.pasteCardList}
          autoSize={{ minRows: 4, maxRows: 8 }}
          className="font-mono text-[13px] rounded-lg border-gray-200 focus:border-blue-400 focus:shadow-[0_0_0_2px_rgba(225,29,72,0.1)]"
          disabled={isChecking || isEnrolling}
        />
        <div className="mt-3">
          <Button
            type="primary"
            onClick={handleCheckCards}
            loading={isChecking}
            disabled={!cardInput.trim() || isEnrolling}
            icon={<Upload size={14} />}
            className="h-[34px] rounded-md shadow-sm"
            style={{ background: THEME_COLOR, borderColor: THEME_COLOR }}
          >
            {isChecking ? t.enrollment.bulk.checking : t.enrollment.bulk.checkCards}
          </Button>
        </div>
      </div>

      {cardStatuses.length > 0 && (
        <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2 duration-300">
          <Divider className="my-0" />

          {/* Summary Badges */}
          <div className="grid grid-cols-3 gap-2">
            <div className="bg-amber-50 border border-amber-100 rounded-lg p-2 text-center">
              <div className="text-[10px] text-amber-500 font-bold uppercase tracking-tighter">Chờ kết nạp</div>
              <div className="text-[18px] font-bold text-amber-600">{pendingCount}</div>
            </div>
            <div className="bg-emerald-50 border border-emerald-100 rounded-lg p-2 text-center">
              <div className="text-[10px] text-emerald-500 font-bold uppercase tracking-tighter">Đã có thẻ</div>
              <div className="text-[18px] font-bold text-emerald-600">{enrolledCount}</div>
            </div>
            <div className="bg-slate-50 border border-slate-100 rounded-lg p-2 text-center">
              <div className="text-[10px] text-slate-400 font-bold uppercase tracking-tighter">Không tìm thấy</div>
              <div className="text-[18px] font-bold text-slate-500">{notFoundCount}</div>
            </div>
          </div>

          {/* Status List */}
          <div className="border border-gray-100 rounded-xl overflow-hidden bg-gray-50/50">
            <div className="max-h-[200px] overflow-y-auto divide-y divide-gray-100">
              {cardStatuses.map((card, idx) => (
                <div key={idx} className="px-4 py-2 flex items-center justify-between hover:bg-white transition-colors">
                  <div className="flex flex-col">
                    <span className="text-[13px] font-mono font-bold text-gray-700">{card.cardNumber}</span>
                    {card.personName && <span className="text-[11px] text-blue-600 font-medium">{card.personName}</span>}
                  </div>
                  <div>
                    {card.status === 'enrolled' && <Badge status="success" text={<span className="text-[11px] text-emerald-600 font-medium">Đã kết nạp</span>} />}
                    {card.status === 'not_found' && <Badge status="default" text={<span className="text-[11px] text-gray-400 font-medium">Không tồn tại</span>} />}
                    {card.status === 'pending' && <Badge status="processing" color="orange" text={<span className="text-[11px] text-amber-600 font-medium">Sẵn sàng</span>} />}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Enrollment Form */}
          {showForm && pendingCount > 0 && (
            <div className="bg-blue-50/30 border border-blue-100 rounded-xl p-4">
              <h4 className="text-[13px] font-bold text-blue-700 mb-4 flex items-center gap-2">
                <CheckCircle size={14} /> Thông tin kết nạp chung
              </h4>
              <Form form={form} layout="vertical" requiredMark={false} className="cd-drawer-form">
                <div className="grid grid-cols-2 gap-4">
                  <Form.Item
                    name="decidedNumber"
                    label={<span className="text-[12px] font-semibold text-gray-600">{t.enrollment.labels.decisionNumber}</span>}
                    rules={[{ required: true, message: t.enrollment.messages.missingDecision }]}
                  >
                    <Input placeholder="VD: 123/QĐ-CĐ" className="rounded-md" />
                  </Form.Item>
                  <Form.Item
                    name="dateJoinUnion"
                    label={<span className="text-[12px] font-semibold text-gray-600">{t.enrollment.labels.dateJoinUnion}</span>}
                    rules={[{ required: true }]}
                  >
                    <Input type="date" className="rounded-md" />
                  </Form.Item>
                </div>
                <Form.Item
                  name="positionUnion"
                  label={<span className="text-[12px] font-semibold text-gray-600">{t.enrollment.labels.unionPosition}</span>}
                >
                  <Input placeholder="VD: Đoàn Viên" className="rounded-md" />
                </Form.Item>
                <Form.Item
                  name="remark"
                  label={<span className="text-[12px] font-semibold text-gray-600">{t.enrollment.labels.note}</span>}
                  className="mb-0"
                >
                  <Input.TextArea placeholder="..." autoSize={{ minRows: 2 }} className="rounded-md" />
                </Form.Item>
              </Form>
            </div>
          )}
        </div>
      )}
    </CDDrawer>
  )
}
