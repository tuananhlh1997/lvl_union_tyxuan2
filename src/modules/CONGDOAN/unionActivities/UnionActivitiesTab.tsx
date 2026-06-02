import { useState, useMemo, useEffect, useRef, memo } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { Table, Empty, Select, Button, Radio, App, Tooltip } from 'antd'
import { Loader2, Download, FileDown, Eye, Upload, Search, Calendar, Activity, Wallet, RefreshCw } from 'lucide-react'
import { getUnionActivitiesApi, downloadUnionActivityFile, type UnionActivity } from './api'
import PDFPreview from './PDFPreview'
import UploadActivityDialog from './UploadActivityDialog'
import { useLanguage } from '@/shared/i18n/useLanguage'
import { useExcelConfigStore } from '@/shared/utils/excelConfigStore'
import { useColumnVisibility } from '@/shared/components/ColumnVisibility'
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

interface UnionActivitiesTabProps {
  activeTab?: 'activities' | 'fund'
  onTabChange?: (tab: 'activities' | 'fund') => void
}

const UnionActivitiesTab = memo(function UnionActivitiesTab({ activeTab, onTabChange }: UnionActivitiesTabProps) {
  const { t } = useLanguage()
  const { message } = App.useApp()
  const queryClient = useQueryClient()
  const currentYear = new Date().getFullYear()

  const [year, setYear] = useState<number>(currentYear)
  const [hasSearched, setHasSearched] = useState(false)
  const [tableFilters, setTableFilters] = useState<Record<string, any>>({})
  const [isExporting, setIsExporting] = useState(false)
  const [isDownloading, setIsDownloading] = useState<string | null>(null)
  const [previewBlob, setPreviewBlob] = useState<Blob | null>(null)
  const [previewFileName, setPreviewFileName] = useState<string>('')
  const [showUploadDialog, setShowUploadDialog] = useState(false)

  const [tableBodyHeight, setTableBodyHeight] = useState(500)
  const tableWrapperRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const el = tableWrapperRef.current
    if (!el) return
    const observer = new ResizeObserver(() => setTableBodyHeight(el.clientHeight))
    observer.observe(el)
    setTableBodyHeight(el.clientHeight)
    return () => observer.disconnect()
  }, [])

  const yearOptions = useMemo(() =>
    Array.from({ length: 15 }, (_, i) => {
      const y = currentYear - i
      return { value: y, label: y.toString() }
    }), [currentYear]
  )

  const { data: activities = [], isLoading, refetch } = useQuery({
    queryKey: ['unionActivities', year, hasSearched],
    queryFn: async () => {
      const response = await getUnionActivitiesApi(year.toString())
      return response.data.data || []
    },
    enabled: hasSearched,
  })

  const handleSearch = () => {
    setHasSearched(true)
    setTimeout(() => refetch(), 0)
  }

  useEffect(() => {
    setHasSearched(false)
    setTableFilters({})
  }, [year])

  const filtered = useMemo(() => {
    return activities.filter((item: any) => {
      return Object.entries(tableFilters).every(([key, values]) => {
        if (!values || (values as any).length === 0) return true
        const dataValue = String(item[key] || '').toLowerCase()
        return (values as any).some((v: any) => dataValue.includes(String(v).toLowerCase()))
      })
    })
  }, [activities, tableFilters])

  const tableColumns = useMemo(() => [
    {
      title: renderHeader(t.union.common.stt),
      dataIndex: 'stt',
      key: 'stt',
      width: 60,
      align: 'center' as const,
      render: (_: any, __: any, index: number) => index + 1,
      fixed: 'left' as const,
    },
    {
      title: renderHeader(t.union.common.actions),
      key: 'actions',
      width: 100,
      align: 'center' as const,
      fixed: 'left' as const,
      render: (_: any, record: UnionActivity) => (
        <div className="flex gap-1 justify-center items-center">
          <Tooltip title={t.union.common.preview}>
            <Button
              type="text"
              size="small"
              disabled={!record.fileContent || !record.fileName?.toLowerCase().endsWith('.pdf')}
              icon={<Eye size={16} className={!record.fileContent || !record.fileName?.toLowerCase().endsWith('.pdf') ? 'text-gray-300' : 'text-emerald-600'} />}
              onClick={(e) => {
                e.stopPropagation()
                if (record.fileContent) {
                  try {
                    const base64Str = record.fileContent as string
                    const binaryStr = window.atob(base64Str)
                    const len = binaryStr.length
                    const bytes = new Uint8Array(len)
                    for (let i = 0; i < len; i++) {
                      bytes[i] = binaryStr.charCodeAt(i)
                    }
                    const blob = new Blob([bytes], { type: 'application/pdf' })
                    setPreviewBlob(blob)
                    setPreviewFileName(record.fileName || 'document.pdf')
                  } catch (error) {
                    message.error('Không thể mở bản xem trước')
                  }
                }
              }}
            />
          </Tooltip>
          <Tooltip title={t.union.common.download}>
            <Button
              type="text"
              size="small"
              onClick={(e) => {
                e.stopPropagation()
                handleDownloadFile(record.monthYear, record.fileName, record.fileContent)
              }}
              loading={isDownloading === record.monthYear}
              disabled={!record.fileContent}
              icon={<FileDown size={16} className={!record.fileContent ? 'text-gray-300' : 'text-blue-600'} />}
            />
          </Tooltip>
        </div>
      )
    },
    {
      title: renderHeader(t.union.activities.columns.monthYear),
      dataIndex: 'monthYear',
      key: 'monthYear',
      width: 120,
      sorter: (a: any, b: any) => (a.monthYear || '').localeCompare(b.monthYear || ''),
    },
    {
      title: renderHeader(t.union.activities.columns.fileName),
      dataIndex: 'fileName',
      key: 'fileName',
      width: 300,
      ellipsis: true,
    },
    {
      title: renderHeader(t.union.activities.columns.remark),
      dataIndex: 'remark',
      key: 'remark',
      width: 250,
    },
    {
      title: renderHeader(t.union.activities.columns.createDate),
      dataIndex: 'createDate',
      key: 'createDate',
      width: 150,
      render: (val: string) => val ? new Date(val).toLocaleDateString('vi-VN') : '-',
      sorter: (a: any, b: any) => new Date(a.createDate || 0).getTime() - new Date(b.createDate || 0).getTime(),
    },
  ], [isDownloading, t])

  const { visibleColumns, renderVisibilityControl } = useColumnVisibility(tableColumns)

  const handleDownloadFile = (monthYear: string, fileName: string, fileContent: string | ArrayBuffer | Uint8Array) => {
    setIsDownloading(monthYear)
    try {
      downloadUnionActivityFile(monthYear, fileName, fileContent)
    } catch (error) {
      message.error(t.union.common.downloadFailed)
    } finally {
      setIsDownloading(null)
    }
  }

  const handleExport = async () => {
    if (filtered.length === 0) {
      message.warning(t.union.common.noDataToExport)
      return
    }
    setIsExporting(true)
    try {
      const { downloadExcelWithSavedConfig } = await import('@/shared/utils/excelExport')
      const dataToExport = filtered.map((item, index) => ({ ...item, stt: index + 1 }))

      // Helper to extract text from JSX titles
      const getExcelText = (node: any): string => {
        if (!node) return ''
        if (typeof node === 'string') return node.replace(/\n/g, ' ')
        if (Array.isArray(node)) return node.map(getExcelText).join(' ')
        if (node.props && node.props.children) return getExcelText(node.props.children)
        return ''
      }

      const columnsData = [
        { field: 'stt', headerName: t.union.common.stt, width: 60 },
        ...visibleColumns.filter(c => (c as any).key !== 'actions').map(c => {
          const field = String((c as any).dataIndex || (c as any).key)
          return {
            field,
            headerName: getExcelText(c.title),
            width: (parseFloat(String(c.width)) || 100),
            valueFormatter: (val: any) => {
              if (field === 'createDate') {
                return val ? dayjs(val).format('DD/MM/YYYY') : ''
              }
              return val
            }
          }
        })
      ]

      await downloadExcelWithSavedConfig(dataToExport, columnsData, `BaoCaoHoatDongDoan_${dayjs().format('YYYYMMDD')}`)
      message.success(t.union.common.exportSuccess)
    } catch (error) {
      message.error(t.union.common.exportFailed)
    } finally {
      setIsExporting(false)
    }
  }

  const totalWidth = visibleColumns.reduce((acc, col) => acc + (Number(col.width) || 100), 0)

  return (
    <div className="flex flex-col h-full bg-white relative overflow-hidden font-sans text-gray-900">
      {/* Toolbar */}
      <div className="shrink-0 px-4 py-1.5 flex items-center justify-between border-b border-gray-200 bg-white z-10 w-full">
        <div className="flex items-center gap-3">
          {onTabChange && (
            <Radio.Group
              size="small"
              buttonStyle="solid"
              value={activeTab}
              onChange={(e) => onTabChange(e.target.value)}
              className="hrm-radio-group-modern"
            >
              <Radio.Button value="activities" className="h-[30px] leading-[28px] text-[12px] font-medium px-4">
                <div className="flex items-center gap-1.5">
                  <Activity size={14} />
                  <span>{t.union.activities.title}</span>
                </div>
              </Radio.Button>
              <Radio.Button value="fund" className="h-[30px] leading-[28px] text-[12px] font-medium px-4">
                <div className="flex items-center gap-1.5">
                  <Wallet size={14} />
                  <span>{t.union.activities.fundTitle}</span>
                </div>
              </Radio.Button>
            </Radio.Group>
          )}
          <div className="w-px h-4 bg-gray-300 mx-1" />
          {renderVisibilityControl({ iconOnly: true })}
          <div className="w-px h-4 bg-gray-300 mx-1" />

          <div className="flex items-center gap-1.5">
            <span className="text-xs font-medium text-gray-500">{t.union.common.year}</span>
            <Select
              options={yearOptions}
              value={year}
              onChange={setYear}
              size="small"
              className="w-24 h-[30px]"
              variant="filled"
            />
          </div>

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
            onClick={() => setShowUploadDialog(true)}
            size="small"
            icon={<Upload size={14} />}
            className="h-[30px] px-3 text-[12px] font-medium text-blue-600 border-blue-200 hover:bg-blue-50 hover:border-blue-300"
          >
            {t.union.activities.buttons.uploadFile}
          </Button>
          <Button
            onClick={handleExport}
            size="small"
            icon={<Download size={14} />}
            className="h-[30px] px-3 text-[12px] font-medium text-emerald-600 border-emerald-200 hover:bg-emerald-50 hover:border-emerald-300"
            disabled={activities.length === 0 || isExporting}
            loading={isExporting}
          >
            {t.union.common.exportExcel}
          </Button>
        </div>
      </div>

      {/* Table Container */}
      <div ref={tableWrapperRef} className="flex-1 overflow-hidden bg-white relative">
        {(hasSearched && (activities.length > 0 || isLoading)) ? (
          <Table
            columns={visibleColumns}
            dataSource={filtered}
            rowKey={(record) => record.monthYear + record.fileName}
            loading={isLoading}
            size="small"
            pagination={false}
            scroll={{ x: totalWidth, y: Math.max(tableBodyHeight - 40, 100) }}
            style={{ ['--category-scroll-y' as string]: `${Math.max(tableBodyHeight - 40, 100)}px` }}
            sticky
            bordered
            className="category-table"
            rowClassName="group hover:bg-blue-50/30"
            onChange={(_pagination, filters) => setTableFilters(filters as any)}
            locale={{ emptyText: ' ' }}
          />
        ) : (
          <div className="h-full flex flex-col items-center justify-center">
            <Empty
              image={Empty.PRESENTED_IMAGE_DEFAULT}
              description={
                <span className="text-gray-400 text-[13px] font-medium">
                  {hasSearched ? t.union.common.noData : t.union.common.pleaseSearchFirst}
                </span>
              }
            />
          </div>
        )}
      </div>

      <style>{`.category-table { --category-scroll-y: ${Math.max(tableBodyHeight - 40, 100)}px; }`}</style>

      {/* Footer / Summary */}
      {hasSearched && activities.length > 0 && (
        <div className="shrink-0 px-4 py-1.5 bg-white border-t border-gray-200 flex items-center justify-between z-10">
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2 text-[13px] text-gray-500">
              <Activity size={14} className="text-blue-500" />
              <span>
                {t.union.common.total}: <strong className="text-blue-600">{filtered.length}</strong>
              </span>
            </div>
          </div>
        </div>
      )}

      <UploadActivityDialog
        open={showUploadDialog}
        onOpenChange={setShowUploadDialog}
        onSuccess={refetch}
      />

      {previewBlob && (
        <PDFPreview
          blob={previewBlob}
          fileName={previewFileName}
          onClose={() => {
            setPreviewBlob(null)
            setPreviewFileName('')
          }}
        />
      )}
    </div>
  )
})

export default UnionActivitiesTab