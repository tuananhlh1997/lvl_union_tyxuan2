import React, { useState, useMemo, useRef, useEffect, memo } from 'react'
import { useQuery, useMutation } from '@tanstack/react-query'
import { Table, Button, Input, App, Modal, Form, Select, Tooltip, Empty, Pagination, Space, Tag, Spin } from 'antd'
import {
  Search,
  Download,
  Plus,
  Edit3,
  RefreshCw,
  Users,
  User,
  Briefcase
} from 'lucide-react'
import {
  getUnionMoneyApi, checkUnionMoneyApi, addUnionMoneyApi, deleteUnionMoneyApi,
  updateUnionMoneyPersonApi, type UnionMoneyData
} from './api'
import { useSessionStorage } from '@/shared/useSessionStorage'
import { useLanguage } from '@/shared/i18n/useLanguage'
import { useExcelConfigStore } from '@/shared/utils/excelConfigStore'
import { useColumnVisibility } from '@/shared/components/ColumnVisibility'
import { renderSearchFilter } from '@/shared/utils/tableHelpers'
import { extractApiList } from '@/shared/utils/apiMapper'
import CDDrawer from '../shared/CDDrawer'
import dayjs from 'dayjs'

const THEME_COLOR = '#1677ff'


const renderHeader = (title: string) => {
  if (!title || typeof title !== 'string') return title
  const lines = title.split('\n')
  if (lines.length <= 1) return title
  return (
    <div className="flex flex-col leading-[1.2] py-1">
      <span className="whitespace-nowrap text-[11px] font-semibold">{lines[0]}</span>
      <span className="text-[10px] font-normal text-gray-500 whitespace-nowrap">{lines[1]}</span>
    </div>
  )
}

const UnionMoneyListPage = memo(function UnionMoneyListPage() {
  const { t } = useLanguage()
  const { message } = App.useApp()
  const [form] = Form.useForm()

  const currentYear = new Date().getFullYear()
  const currentMonth = new Date().getMonth() + 1

  const [tableBodyHeight, setTableBodyHeight] = useState<number>(400)
  const tableWrapperRef = useRef<HTMLDivElement>(null)

  const [month, setMonth] = useSessionStorage('unionMoney_month', String(currentMonth).padStart(2, '0'))
  const [year, setYear] = useSessionStorage('unionMoney_year', String(currentYear))

  const [activeFilters, setActiveFilters] = useState({
    month: month,
    year: year,
    refreshKey: 0
  })

  const [currentPage, setCurrentPage] = useState(1)
  const [pageSize, setPageSize] = useState(50)
  const [showDrawer, setShowDrawer] = useState(false)
  const [dialogMode, setDialogMode] = useState<'add' | 'update'>('add')
  const [selectedRow, setSelectedRow] = useState<UnionMoneyData | null>(null)
  const [isExporting, setIsExporting] = useState(false)
  const [isProcessing, setIsProcessing] = useState(false)
  const [tableFilters, setTableFilters] = useState<Record<string, any>>({})

  const monthOptions = Array.from({ length: 12 }, (_, i) => ({
    value: String(i + 1).padStart(2, '0'),
    label: `${t.union.money.labels.month} ${i + 1}`
  }))

  const yearOptions = Array.from({ length: 10 }, (_, i) => {
    const y = currentYear - i + 1
    return { value: String(y), label: String(y) }
  })

  const handleSearch = () => {
    setActiveFilters({
      month,
      year,
      refreshKey: activeFilters.refreshKey + 1
    })
    setCurrentPage(1)
  }

  const { data: unionMoneyList = [], isLoading, refetch } = useQuery({
    queryKey: ['unionMoney', activeFilters.month, activeFilters.year, activeFilters.refreshKey],
    queryFn: async () => {
      const formattedDate = `${activeFilters.month}-${activeFilters.year}`
      const response = await getUnionMoneyApi(formattedDate)
      return extractApiList<UnionMoneyData>(response)
    },
    enabled: activeFilters.refreshKey > 0,
  })

  useEffect(() => {
    const el = tableWrapperRef.current
    if (!el) return
    const observer = new ResizeObserver(() => setTableBodyHeight(el.clientHeight))
    observer.observe(el)
    setTableBodyHeight(el.clientHeight)
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    setCurrentPage(1)
  }, [tableFilters, activeFilters.year, activeFilters.month])

  const submitMutation = useMutation({
    mutationFn: async (values: { money: number; otherMoney: number; remark?: string }) => {
      const formattedMonth = String(activeFilters.month).padStart(2, '0')
      const formattedDate = `${formattedMonth}-${activeFilters.year}`
      return updateUnionMoneyPersonApi({
        monthYear: formattedDate,
        personSerialKey: selectedRow?.personSerialKey || selectedRow?.personId || '',
        unionMoney: Number(values.money),
        otherMoney: Number(values.otherMoney)
      })
    },
    onSuccess: () => {
      setShowDrawer(false)
      setSelectedRow(null)
      handleSearch()
      message.success(t.union.money.messages.updateSuccess)
    },
    onError: () => {
      message.error(t.union.money.messages.updateFailed)
    },
  })

  const filteredData = useMemo(() => {
    let result = unionMoneyList
    result = result.filter(e => {
      return Object.entries(tableFilters).every(([key, values]) => {
        if (!values || (values as any).length === 0) return true
        const searchValues = values as string[]
        const dataValue = String((e as any)[key] || '')
        return searchValues.some(val =>
          dataValue.toLowerCase().includes(String(val).toLowerCase())
        )
      })
    })
    return result
  }, [unionMoneyList, tableFilters])

  const paginatedData = useMemo(() => {
    return filteredData.slice((currentPage - 1) * pageSize, currentPage * pageSize)
  }, [filteredData, currentPage, pageSize])

  const stats = useMemo(() => {
    return {
      total: filteredData.length,
      totalMoney: filteredData.reduce((acc, curr) => acc + (curr.unionMoney || 0) + (curr.otherMoney || 0), 0)
    }
  }, [filteredData])

  const columns = useMemo(() => {
    const cols = [
      {
        title: renderHeader(t.union.money.columns.actions),
        key: 'actions',
        width: 80,
        fixed: 'left' as const,
        align: 'center' as const,
        render: (_: any, record: UnionMoneyData) => (
          <Tooltip title={t.union.money.dialog.updateTitle} mouseEnterDelay={0.2} arrow={false}>
            <Button
              type="text"
              size="small"
              icon={<Edit3 size={14} strokeWidth={2} />}
              style={{ color: '#2563eb' }}
              className="hover:!text-[#1d4ed8] hover:bg-blue-50 h-7 w-7 flex items-center justify-center rounded-md transition-colors mx-auto"
              onClick={() => {
                setSelectedRow(record)
                setDialogMode('update')
                form.setFieldsValue({
                  money: record.unionMoney || 0,
                  otherMoney: record.otherMoney || 0,
                  remark: record.remark || ''
                })
                setShowDrawer(true)
              }}
            />
          </Tooltip>
        ),
      },
      {
        title: renderHeader(t.union.money.columns.personId),
        dataIndex: 'personId',
        key: 'personId',
        width: 100,
        fixed: 'left' as const,
        sorter: (a: any, b: any) => (a.personId || '').localeCompare(b.personId || ''),
        ...renderSearchFilter('Tìm số thẻ...')
      },
      {
        title: renderHeader(t.union.money.columns.personName),
        dataIndex: 'personName',
        key: 'personName',
        width: 200,
        fixed: 'left' as const,
        sorter: (a: any, b: any) => (a.personName || '').localeCompare(b.personName || ''),
        ...renderSearchFilter('Tìm tên...')
      },
      {
        title: renderHeader(t.union.money.columns.department),
        dataIndex: 'departmentCurrent',
        key: 'departmentCurrent',
        width: 180,
        ...renderSearchFilter('Tìm đơn vị...')
      },
      { title: renderHeader(t.union.money.columns.decidedNumber), dataIndex: 'decidedNumber', key: 'decidedNumber', width: 120 },
      {
        title: renderHeader(t.union.money.columns.nation),
        dataIndex: 'nationName',
        key: 'nationName',
        width: 100,
        ...renderSearchFilter('Tìm dân tộc...')
      },
      {
        title: renderHeader(t.union.money.columns.nam),
        dataIndex: 'male',
        key: 'male',
        width: 70,
        align: 'center' as const,
        render: (v: any) => {
          const s = String(v || '').trim().toUpperCase()
          return (s === 'X' || s === 'V' || s === '1' || s === 'TRUE' || s === 'Y') ? <span className="font-bold text-gray-700">✓</span> : ''
        }
      },
      {
        title: renderHeader(t.union.money.columns.nu),
        dataIndex: 'female',
        key: 'female',
        width: 70,
        align: 'center' as const,
        render: (v: any) => {
          const s = String(v || '').trim().toUpperCase()
          return (s === 'X' || s === 'V' || s === '1' || s === 'TRUE' || s === 'Y') ? <span className="font-bold text-pink-600">✓</span> : ''
        }
      },
      {
        title: renderHeader(t.union.money.columns.birthday),
        dataIndex: 'birthday',
        key: 'birthday',
        width: 110,
        align: 'center' as const,
        render: (v: any) => v ? dayjs(v).format('DD/MM/YYYY') : '-'
      },
      {
        title: renderHeader(t.union.money.columns.joinDate),
        dataIndex: 'dateJoinUnion',
        key: 'dateJoinUnion',
        width: 120,
        align: 'center' as const,
        render: (v: any) => v ? dayjs(v).format('DD/MM/YYYY') : '-'
      },
      {
        title: renderHeader(t.union.money.columns.unionMoney),
        dataIndex: 'unionMoney',
        key: 'unionMoney',
        width: 120,
        align: 'right' as const,
        render: (v: any) => (v || 0).toLocaleString('vi-VN'),
      },
      {
        title: renderHeader(t.union.money.columns.otherMoney),
        dataIndex: 'otherMoney',
        key: 'otherMoney',
        width: 120,
        align: 'right' as const,
        render: (v: any) => (v || 0).toLocaleString('vi-VN'),
      },
      { title: renderHeader(t.union.money.columns.signed), dataIndex: 'signed', key: 'signed', width: 100, align: 'center' as const },
      { title: renderHeader(t.union.money.columns.remark), dataIndex: 'remark', key: 'remark', width: 220 },
    ]
    return cols.map(col => ({
      ...col,
      filteredValue: tableFilters[(col as any).key || (col as any).dataIndex] || null
    }))
  }, [t, form, tableFilters])

  const { visibleColumns, renderVisibilityControl } = useColumnVisibility(columns)
  const tableColumns = visibleColumns.map(col => col)
  const totalWidth = visibleColumns.reduce((acc, col) => acc + (parseFloat(String(col.width)) || 150), 0)



  const handleCheck = async () => {
    setDialogMode('add')
    form.setFieldsValue({ unionMoney: 0, otherMoney: 0, remark: '' })
    setShowDrawer(true)
  }

  const handleDialogSubmit = async () => {
    try {
      const values = await form.validateFields()
      setIsProcessing(true)
      if (dialogMode === 'add') {
        const formattedDate = `${month}-${year}`
        const checkResponse = await checkUnionMoneyApi(formattedDate)
        if (checkResponse.data.data) {
          Modal.confirm({
            title: t.union.money.dialog.confirmTitle || 'Xác nhận',
            content: t.union.money.dialog.confirmOverwrite || 'Dữ liệu đã tồn tại, bạn có muốn xóa và tạo lại?',
            okText: t.union.common.confirm,
            cancelText: t.union.common.cancel,
            onOk: async () => {
              await deleteUnionMoneyApi(formattedDate)
              await addUnionMoneyApi({
                monthYear: formattedDate,
                money: Number(values.unionMoney),
                otherMoney: Number(values.otherMoney),
              })
              setShowDrawer(false)
              handleSearch()
              message.success(t.union.money.messages.createSuccess)
            }
          })
        } else {
          await addUnionMoneyApi({
            monthYear: formattedDate,
            money: Number(values.money),
            otherMoney: Number(values.otherMoney),
          })
          setShowDrawer(false)
          handleSearch()
          message.success(t.union.money.messages.createSuccess)
        }
      } else {
        submitMutation.mutate(values)
      }
    } catch (err: any) {
      if (err?.response?.data?.messageVi) {
        message.error(err.response.data.messageVi)
      }
    } finally {
      setIsProcessing(false)
    }
  }

  const handleExportExcel = async () => {
    if (filteredData.length === 0) {
      message.warning(t.union.common.noDataToExport)
      return
    }
    setIsExporting(true)
    try {
      const { downloadExcelWithSavedConfig } = await import('@/shared/utils/excelExport')
      const dataWithSTT = filteredData.map((item, index) => ({ stt: index + 1, ...item }))
      const getExcelText = (node: any): string => {
        if (!node) return ''
        if (typeof node === 'string') return node.replace(/\n/g, ' ')
        if (Array.isArray(node)) return node.map(getExcelText).join(' ')
        if (node.props && node.props.children) return getExcelText(node.props.children)
        return ''
      }
      const colsData = [
        { field: 'stt', headerName: 'STT', width: 50 },
        ...tableColumns.map(c => {
          const field = String(c.dataIndex || c.key)
          return {
            field,
            headerName: getExcelText(c.title),
            width: (parseFloat(String(c.width)) || 100),
            valueFormatter: (val: any) => {
              if (field === 'birthday' || field === 'dateJoinUnion') {
                return val ? dayjs(val).format('DD/MM/YYYY') : ''
              }
              if (field === 'male' || field === 'female') {
                const s = String(val || '').trim().toUpperCase()
                return (s === 'X' || s === 'V' || s === '1' || s === 'TRUE' || s === 'Y') ? '✓' : ''
              }
              if (field === 'unionMoney' || field === 'otherMoney') {
                return val || 0
              }
              return val
            }
          }
        })
      ]
      await downloadExcelWithSavedConfig(
        dataWithSTT,
        colsData,
        `DoanPhi_${activeFilters.month}_${activeFilters.year}`,
        { sheetName: 'Union Fees' }
      )
      message.success(t.union.common.exportSuccess)
    } catch (error) {
      message.error(t.union.common.exportFailed)
    } finally {
      setIsExporting(false)
    }
  }

  return (
    <div className="flex flex-col h-full bg-white relative overflow-hidden font-sans text-gray-900">
      <div className="shrink-0 px-4 py-1.5 flex items-center justify-between border-b border-gray-200 bg-white z-10 w-full">
        <div className="flex items-center gap-3">
          {renderVisibilityControl({ iconOnly: true })}
          <div className="w-px h-4 bg-gray-300 mx-1" />
          <Select
            options={monthOptions}
            value={month}
            onChange={setMonth}
            size="small"
            className="h-[30px] w-28"
          />
          <Select
            options={yearOptions}
            value={year}
            onChange={setYear}
            size="small"
            className="h-[30px] w-24"
          />
          <Button
            type="primary"
            size="small"
            icon={<Search size={14} />}
            onClick={handleSearch}
            loading={isLoading}
            className="h-[30px] px-4 text-[12px] font-bold shadow-sm rounded-md"
            style={{ background: THEME_COLOR, borderColor: THEME_COLOR }}
          >
            {t.union.common.search}
          </Button>
        </div>

        <div className="flex items-center gap-2">
          <Button
            type="primary"
            size="small"
            icon={<Plus size={14} />}
            onClick={handleCheck}
            className="h-[30px] px-3 text-[12px] font-bold bg-blue-600 border-blue-600 hover:bg-blue-700 shadow-sm"
          >
            {t.union.money.buttons.createList}
          </Button>

          <Button
            size="small"
            icon={<Download size={14} />}
            className="h-[30px] px-3 text-[12px] font-medium hover:text-emerald-600 hover:border-emerald-600 transition-colors"
            onClick={handleExportExcel}
            disabled={filteredData.length === 0 || isExporting}
            loading={isExporting}


          >
            {t.union.common.exportExcel}
          </Button>
        </div>
      </div>

      <div ref={tableWrapperRef} className="flex-1 overflow-hidden bg-white relative">
        {isLoading ? (
          <div className="h-full flex items-center justify-center">
            <Spin tip={t.union.common.loading || 'Đang tải...'} size="large" />
          </div>
        ) : activeFilters.refreshKey > 0 ? (
          <Table
            columns={tableColumns}
            dataSource={paginatedData}
            rowKey={(record, index) => record.personId || String(index)}
            loading={isExporting}
            size="small"
            pagination={false}
            scroll={{ x: 'max-content', y: Math.max(tableBodyHeight - 55, 100) }}
            bordered
            className="category-table"
            rowClassName="group hover:bg-blue-50/30"
            onChange={(_pagination, filters) => setTableFilters(filters as any)}
            locale={{
              emptyText: (
                <Empty
                  image={Empty.PRESENTED_IMAGE_SIMPLE}
                  description={t.union.common.noData}
                />
              )
            }}
          />
        ) : (
          <div className="h-full flex flex-col items-center justify-center">
            <Empty
              image={Empty.PRESENTED_IMAGE_DEFAULT}
              description={
                <span className="text-gray-400 text-[13px] font-medium">
                  {activeFilters.refreshKey > 0 ? t.union.common.noData : t.union.common.pleaseSearchFirst}
                </span>
              }
            />
          </div>
        )}
      </div>

      {/* Footer / Pagination */}
      <div className="shrink-0 px-4 py-1.5 bg-white border-t border-gray-200 flex items-center justify-between z-10">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2 text-[13px] text-gray-500">
            <Users size={14} />
            <span>
              {t.union.common.showing}{' '}
              <strong className="text-gray-700">
                {filteredData.length > 0 ? Math.min((currentPage - 1) * pageSize + 1, filteredData.length) : 0} - {Math.min(currentPage * pageSize, filteredData.length)}
              </strong>{' '}
              / <strong className="text-gray-700">{filteredData.length}</strong>
            </span>
          </div>
          <div className="h-4 w-px bg-gray-300" />
          <div className="flex items-center gap-3 text-[12px]">
            <span className="text-blue-600 font-medium">Tổng đoàn viên: <strong className="text-blue-700">{stats.total.toLocaleString()}</strong></span>
            <span className="text-blue-600 font-medium">Tổng tiền: <strong className="text-blue-700">{stats.totalMoney.toLocaleString('vi-VN')} đ</strong></span>
          </div>
        </div>

        <Pagination
          current={currentPage}
          pageSize={pageSize}
          total={filteredData.length}
          pageSizeOptions={['50', '100', '200', '500']}
          showSizeChanger
          size="small"
          onChange={(p, s) => { setCurrentPage(p); setPageSize(s); }}
          className="custom-pagination"
        />
      </div>

      <CDDrawer
        open={showDrawer}
        onClose={() => setShowDrawer(false)}
        title={dialogMode === 'add' ? t.union.money.dialog.addTitle : t.union.money.dialog.updateTitle}
        subtitle={(dialogMode === 'update' && selectedRow) ? (
          <div className="flex items-center gap-3 text-[13px]">
            <span className="font-semibold text-gray-800">{selectedRow.personName}</span>
            <span className="text-gray-400 font-mono text-[11px]">{selectedRow.personId}</span>
            {selectedRow.departmentCurrent && <span className="text-gray-500">— {selectedRow.departmentCurrent}</span>}
          </div>
        ) : undefined}
        cancelText={t.union.common.cancel}
        submitText={dialogMode === 'add' ? t.union.money.buttons.createList : t.union.common.save}
        loading={isProcessing}
        onSubmit={() => form.submit()}
      >
        <Form
          form={form}
          layout="vertical"
          onFinish={handleDialogSubmit}
          requiredMark={false}
          className="cd-drawer-form"
        >
          <div className="space-y-4">
            <Form.Item
              name="money"
              label={t.union.money.labels.unionMoney}
              rules={[{ required: true, message: t.union.money.messages.enterUnionMoney }]}
            >
              <Input
                type="number"
                placeholder={t.union.money.messages.enterUnionMoney}
                className="h-10 text-[13px] rounded-lg"
                suffix={<span className="text-gray-400 text-[11px] font-medium">VND</span>}
              />
            </Form.Item>
            <Form.Item
              name="otherMoney"
              label={t.union.money.labels.otherMoney}
              rules={[{ required: true, message: t.union.money.messages.enterOtherMoney }]}
            >
              <Input
                type="number"
                placeholder={t.union.money.messages.enterOtherMoney}
                className="h-10 text-[13px] rounded-lg"
                suffix={<span className="text-gray-400 text-[11px] font-medium">VND</span>}
              />
            </Form.Item>
            {dialogMode === 'update' && (
              <Form.Item
                name="remark"
                label={t.union.common.remark}
              >
                <Input.TextArea
                  placeholder={t.enrollment.placeholders.enterNote}
                  autoSize={{ minRows: 3, maxRows: 6 }}
                  className="text-[13px] rounded-lg"
                />
              </Form.Item>
            )}
          </div>
        </Form>
      </CDDrawer>
    </div>
  )
})

export default UnionMoneyListPage

