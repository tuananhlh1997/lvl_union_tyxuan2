import React, { useState, useEffect, useMemo, useRef } from 'react'
import { Button } from '@/components/ui/button'
import { Download, Search, Plus, X, Loader2 } from 'lucide-react'
import type { ColDef } from 'ag-grid-community'
import { useToast } from '@/components/ui/use-toast'
import { StandardDataTable, TABLE_HEADER_STYLE, ColumnSelector } from '@/shared/components'
import { useRecruitments, useConfirmRecruitment } from './hooks'
import { useColumnVisibility } from '@/shared/hooks'
import { useCurrentUserPermissions } from '@/modules/system/permission/hooks'
import { useSessionStorage } from '@/shared/useSessionStorage'
import { checkPersonWorkingApi, checkBlacklistApi, type PersonWorkingResponse } from './api'
import type { Recruitment } from './api'
import AddRecruitmentDialog from './AddRecruitmentDialog'
import DeleteRecruitmentDialog from './DeleteRecruitmentDialog'
import WorkingPersonDialog from './WorkingPersonDialog'
import BlacklistAlertDialog from './BlacklistAlertDialog'
import { PersonInfoDialog } from './PersonInfoDialog'
import ConfirmedRecruitmentTab from './ConfirmedRecruitmentTab'
import PreviewTab from './PreviewTab'
import type { RecruitmentPreview } from './supabase'
import { DatePicker } from '@/components/ui/date_picker'

const ITEMS_PER_PAGE = 50

const formatDate = (dateString?: string | null) => {
  if (!dateString) return ''
  const date = new Date(dateString)
  if (isNaN(date.getTime())) return dateString
  const day = String(date.getDate()).padStart(2, '0')
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const year = date.getFullYear()
  return `${day}/${month}/${year}`
}

const getInterviewResultBadgeColor = (status?: string) => {
  switch (status) {
    case 'Đạt':
      return 'bg-green-100 text-green-800 border border-green-300'
    case 'Không đạt':
      return 'bg-red-100 text-red-800 border border-red-300'
    case 'Đợi điện thoại':
      return 'bg-yellow-100 text-yellow-800 border border-yellow-300'
    case 'Đợi bổ sung':
      return 'bg-blue-100 text-blue-800 border border-blue-300'
    case 'Hẹn PV':
      return 'bg-purple-100 text-purple-800 border border-purple-300'
    case 'Bảo lưu':
      return 'bg-gray-100 text-gray-800 border border-gray-300'
    default:
      return 'bg-gray-100 text-gray-700 border border-gray-200'
  }
}

const InterviewResultBadge = ({ value }: { value?: string }) => {
  if (!value) return <span>-</span>
  const badgeColor = getInterviewResultBadgeColor(value)
  return (
    <span className={`px-2 py-0.5 rounded text-xs font-medium ${badgeColor}`}>
      {value}
    </span>
  )
}

export default function RecruitmentPage() {
  const { toast } = useToast()
  const { data: permissions } = useCurrentUserPermissions('NS-NS-TD')
  const [activeTab, setActiveTab] = useSessionStorage('recruitment_activeTab', 'preview')
  const [fromDate, setFromDate] = useSessionStorage('recruitment_fromDate', new Date().toISOString().split('T')[0])
  const [toDate, setToDate] = useSessionStorage('recruitment_toDate', new Date().toISOString().split('T')[0])
  const [searchParams, setSearchParams] = useState({
    fromDate: fromDate,
    toDate: toDate
  })
  const [showAddDialog, setShowAddDialog] = useState(false)
  const [qrInput, setQrInput] = useState('')
  const [cccdInput, setCccdInput] = useState('')
  const [prefilledData, setPrefilledData] = useState<Partial<Recruitment> | null>(null)
  const [showWorkingAlert, setShowWorkingAlert] = useState(false)
  const [workingPerson, setWorkingPerson] = useState<PersonWorkingResponse | null>(null)
  const [showBlacklistAlert, setShowBlacklistAlert] = useState(false)
  const [showPersonInfo, setShowPersonInfo] = useState(false)
  const [recruitmentToDelete, setRecruitmentToDelete] = useState<Recruitment | null>(null)
  const [isEditing, setIsEditing] = useState(false)
  const [showDeleteDialog, setShowDeleteDialog] = useState(false)
  const [selectedCount, setSelectedCount] = useState(0)

  const confirmMutation = useConfirmRecruitment()
  const gridRef = useRef<any>(null)

  const { data: recruitments = [], isLoading, refetch } = useRecruitments(searchParams)

  const canExport = permissions?.can_Export ?? false
  const canAdd = permissions?.can_Add ?? false
  const canEdit = permissions?.can_Edit ?? false
  const canDelete = permissions?.can_Delete ?? false

  useEffect(() => {
    setSearchParams({ fromDate, toDate })
  }, [])

  useEffect(() => {
    if (qrInput.includes('|') && qrInput.split('|').length >= 7) {
      const parts = qrInput.split('|')
      const cccd = parts[0]
      checkPersonWorkingApi(cccd).then(response => {
        if (response.data.success && response.data.data.length > 0) {
          toast({
            title: 'Cảnh báo',
            description: `Người này còn đi làm tại ${response.data.data[0].department_Current}`,
            variant: 'destructive'
          })
        } else {
          const parsed = parseQRData(qrInput)
          if (parsed) {
            setPrefilledData(parsed)
            setQrInput('')
            setShowAddDialog(true)
          }
        }
      })
    }
  }, [qrInput])

  useEffect(() => {
    if (cccdInput.includes('|') && cccdInput.split('|').length >= 7) {
      const parts = cccdInput.split('|')
      const cccd = parts[0]
      checkBlacklistApi(cccd).then(blacklistResponse => {
        if (blacklistResponse.data.success && blacklistResponse.data.data === true) {
          setShowBlacklistAlert(true)
          setCccdInput('')
          return
        }
        checkPersonWorkingApi(cccd).then(response => {
          if (response.data.success && response.data.data.length > 0) {
            setWorkingPerson(response.data.data[0])
            setShowWorkingAlert(true)
            return
          }
          const parsed = parseQRData(cccdInput)
          if (parsed) {
            setPrefilledData(parsed)
            setCccdInput('')
            setShowAddDialog(true)
          }
        })
      })
    } else if (cccdInput.length === 12 && /^\d+$/.test(cccdInput)) {
      checkBlacklistApi(cccdInput).then(blacklistResponse => {
        if (blacklistResponse.data.success && blacklistResponse.data.data === true) {
          setShowBlacklistAlert(true)
          setCccdInput('')
          return
        }
        checkPersonWorkingApi(cccdInput).then(response => {
          if (response.data.success && response.data.data.length > 0) {
            toast({
              title: 'Cảnh báo',
              description: `Người này còn đi làm tại ${response.data.data[0].department_Current}`,
              variant: 'destructive'
            })
          }
        })
      })
    }
  }, [cccdInput])

  const handleSearch = () => {
    setSearchParams({ fromDate, toDate })
  }

  const handleEditClick = (recruitment: Recruitment) => {
    setPrefilledData(recruitment)
    setIsEditing(!recruitment.confirm)
    setShowAddDialog(true)
  }

  const handleDeleteClick = (recruitment: Recruitment) => {
    setRecruitmentToDelete(recruitment)
    setShowDeleteDialog(true)
  }

  const handleConfirmClick = async (recruitment: Recruitment) => {
    if (!recruitment.confirm && (!recruitment.ngayPv || !recruitment.ngayDiLamChinhThuc)) {
      toast({
        title: 'Cảnh báo',
        description: 'Phải có ngày phỏng vấn và ngày đi làm mới được xác nhận',
        variant: 'destructive',
      })
      return
    }

    try {
      await confirmMutation.mutateAsync({
        id: recruitment.id,
        isConfirmed: !recruitment.confirm
      })
      toast({
        title: 'Thành công',
        description: recruitment.confirm ? 'Bỏ xác nhận thành công' : 'Xác nhận thành công',
        variant: 'success',
      })
    } catch (err) {
      const errorMsg = (err as any)?.response?.data?.messageVi || 'Thao tác thất bại'
      toast({
        title: 'Lỗi',
        description: errorMsg,
        variant: 'destructive',
      })
    }
  }

  const handleConfirmSelected = async () => {
    if (!gridRef.current) return

    const selectedRows = gridRef.current.getSelectedRows()

    if (selectedRows.length === 0) {
      toast({
        title: 'Thông báo',
        description: 'Không có hồ sơ nào để xác nhận',
        variant: 'default',
      })
      return
    }

    try {
      await Promise.all(
        selectedRows.map((r: Recruitment) =>
          confirmMutation.mutateAsync({ id: r.id, isConfirmed: true })
        )
      )
      toast({
        title: 'Thành công',
        description: `Xác nhận ${selectedRows.length} hồ sơ thành công`,
        variant: 'success',
      })
      gridRef.current.deselectAll()
      setSelectedCount(0)
    } catch (err) {
      const errorMsg = (err as any)?.response?.data?.messageVi || 'Thao tác thất bại'
      toast({
        title: 'Lỗi',
        description: errorMsg,
        variant: 'destructive',
      })
    }
  }

  const headerComponent = useMemo(() => {
    return () => {
      return selectedCount > 0 ? (
        <div className="flex items-center justify-center gap-2">
          <span className="text-sm font-medium">{selectedCount}</span>
          <Button
            onClick={handleConfirmSelected}
            size="sm"
            className="!px-2 !py-1 !h-6 !text-xs !bg-green-600 hover:!bg-green-700"
            disabled={confirmMutation.isPending}
          >
            Xác nhận
          </Button>
        </div>
      ) : (
        <span>Thao tác</span>
      )
    }
  }, [selectedCount, confirmMutation.isPending])

  const parseQRData = (data: string) => {
    const parts = data.trim().split('|')
    if (parts.length < 7) {
      toast({
        title: 'Lỗi',
        description: 'Mã QR không hợp lệ',
        variant: 'destructive'
      })
      return null
    }

    const [cccd, cmnd, hoTen, ngaySinh, gioiTinh, diaChi, ngayCap] = parts

    const formatDate = (dateStr: string) => {
      if (!dateStr || dateStr.length !== 8) return ''
      return `${dateStr.substring(4, 8)}-${dateStr.substring(2, 4)}-${dateStr.substring(0, 2)}`
    }

    const addressParts = diaChi.split(',').map(part => part.trim())
    let soNha = ''
    let xaTT = ''
    let huyenTT = ''
    let tinhTT = ''

    if (addressParts.length >= 4) {
      tinhTT = addressParts[addressParts.length - 1]
      huyenTT = addressParts[addressParts.length - 2]
      xaTT = addressParts[addressParts.length - 3]
      soNha = addressParts.slice(0, addressParts.length - 3).join(', ')
    } else if (addressParts.length === 3) {
      soNha = addressParts[0]
      xaTT = addressParts[1]
      huyenTT = addressParts[2]
    } else if (addressParts.length === 2) {
      const hasTinh = addressParts.some(part => /tỉnh|thành phố|quận|huyện/i.test(part))
      if (hasTinh) {
        huyenTT = addressParts[0]
        tinhTT = addressParts[1]
      } else {
        soNha = addressParts[0]
        xaTT = addressParts[1]
      }
    } else {
      soNha = addressParts[0]
    }

    const ngaySinhFormatted = formatDate(ngaySinh)
    const ngayCapFormatted = formatDate(ngayCap)

    return {
      cccd,
      cmnd,
      hoTen,
      ngaySinh: ngaySinhFormatted,
      gioiTinh,
      soNha,
      xaTT,
      huyenTT,
      tinhTT,
      xaQQ: xaTT,
      huyenQQ: huyenTT,
      tinhQQ: tinhTT,
      ngayCap: ngayCapFormatted,
    } as Partial<Recruitment>
  }

  const handleQRSubmit = () => {
    const parsed = parseQRData(qrInput)
    if (parsed) {
      setPrefilledData(parsed)
      setQrInput('')
      setShowAddDialog(true)
    }
  }

  const defaultVisibleColumns = [
    'soThe', 'id', 'hoTen', 'ngayPv', 'ketQuaPhongVan', 'loaiCongViec',
    'gioiTinh', 'ngaySinh', 'honNhan', 'soCon', 'cccd', 'cmnd', 'ngayCap',
    'noiCap', 'diaChi', 'queQuan', 'hocVan', 'chuyenMon', 'ngoaiNgu',
    'tinHoc', 'tonGiao', 'danToc', 'quocTich', 'loaiDt', 'sdt', 'dtdd',
    'kenhTuyenDung', 'hoTenNguoiGioiThieu', 'soTheNguoiGioiThieu',
    'donViNguoiGioiThieu', 'nguyenVong', 'trangThai', 'tayNghe',
    'phongVanKhac', 'ketQuaHoSo', 'noiDungBoSung', 'ngayHenPhongVan',
    'ngayDiLamChinhThuc', 'ghiChu', 'confirm', 'daChuyen'
  ]

  const columnVisibility = useColumnVisibility({ defaultVisibleColumns })

  // Hàm kiểm tra row có thể chọn được không
  const isRowSelectable = (params: any) => {
    const data = params.data || params
    return !data?.confirm &&
      data?.ketQuaPhongVan === 'Đạt' &&
      !!data?.ngayPv &&
      !!data?.ngayDiLamChinhThuc
  }

  const columns: ColDef[] = useMemo(() => [
    {
      headerName: 'STT',
      width: 70,
      pinned: 'left',
      lockPosition: 'left',
      valueGetter: (params) => (params.node?.rowIndex || 0) + 1,
      cellStyle: { textAlign: 'center' }
    },
    {
      headerName: 'Thao tác',
      width: 120,
      pinned: 'left',
      lockPosition: 'left',
      cellClass: 'ag-center-aligned',
      headerClass: 'ag-center-aligned',
      headerComponent: headerComponent,
      cellRenderer: (params: any) => (
        <div className="flex items-center justify-center gap-1">
          <button
            onClick={() => handleConfirmClick(params.data)}
            disabled={confirmMutation.isPending || params.data.ketQuaPhongVan !== 'Đạt' || params.data.daChuyen || (!params.data.confirm && (!params.data.ngayPv || !params.data.ngayDiLamChinhThuc))}
            className={`px-1.5 py-0.5 rounded cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed transition-colors ${params.data.confirm
              ? 'bg-green-500 hover:bg-green-600'
              : 'bg-blue-500 hover:bg-blue-600'
              }`}
            title={params.data.confirm ? 'Bỏ xác nhận' : 'Xác nhận'}
          >
            {params.data.confirm ? (
              <svg className="w-3.5 h-3.5 text-white" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
              </svg>
            ) : (
              <svg className="w-3.5 h-3.5 text-white" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-11a1 1 0 10-2 0v2H7a1 1 0 100 2h2v2a1 1 0 102 0v-2h2a1 1 0 100-2h-2V7z" clipRule="evenodd" />
              </svg>
            )}
          </button>
          <button
            onClick={() => handleEditClick(params.data)}
            className="p-1 rounded hover:bg-yellow-100 cursor-pointer"
            title="Sửa"
          >
            <svg className="w-4 h-4 text-yellow-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
            </svg>
          </button>
          <button
            onClick={() => handleDeleteClick(params.data)}
            disabled={params.data.confirm}
            className="p-1 rounded hover:bg-red-100 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
            title="Xóa"
          >
            <svg className="w-4 h-4 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
            </svg>
          </button>
        </div>
      ) as any,
    },
    { field: 'soThe', headerName: 'Số thẻ', width: 100, pinned: 'left', filter: true, hide: true },
    { field: 'id', headerName: 'Mã HS', width: 120, pinned: 'left', filter: true },
    {
      field: 'ngayPv',
      headerName: 'Ngày PV',
      width: 120,
      pinned: 'left',
      valueFormatter: (params) => formatDate(params.value)
    },
    {
      field: 'ketQuaPhongVan',
      headerName: 'KQ Phỏng vấn',
      pinned: 'left',
      width: 120,
      cellClass: 'ag-center-aligned',
      headerClass: 'ag-center-aligned',
      cellRenderer: (params: any) => <InterviewResultBadge value={params.value} />
    },
    { field: 'loaiCongViec', headerName: 'Loại CV', pinned: 'left', width: 150 },
    { field: 'hoTen', headerName: 'Họ và Tên', width: 200, pinned: 'left', filter: true },
    {
      field: 'ngaySinh',
      headerName: 'Ngày sinh',
      width: 120,
      valueFormatter: (params) => formatDate(params.value)
    },
    { field: 'gioiTinh', headerName: 'Giới tính', width: 100 },
    { field: 'honNhan', headerName: 'Hôn nhân', width: 100 },
    { field: 'soCon', headerName: 'Số con', width: 80 },
    { field: 'cccd', headerName: 'CCCD', width: 130 },
    { field: 'cmnd', headerName: 'CMND', width: 130 },
    {
      field: 'ngayCap',
      headerName: 'Ngày cấp',
      width: 120,
      valueFormatter: (params) => formatDate(params.value)
    },
    { field: 'noiCap', headerName: 'Nơi cấp', width: 200 },
    { field: 'diaChi', headerName: 'Địa chỉ', width: 250 },
    { field: 'queQuan', headerName: 'Quê quán', width: 250 },
    { field: 'hocVan', headerName: 'Học vấn', width: 100 },
    { field: 'chuyenMon', headerName: 'Chuyên môn', width: 120 },
    { field: 'ngoaiNgu', headerName: 'Ngoại ngữ', width: 100 },
    { field: 'tinHoc', headerName: 'Tin học', width: 100 },
    { field: 'tonGiao', headerName: 'Tôn giáo', width: 100 },
    { field: 'danToc', headerName: 'Dân tộc', width: 100 },
    { field: 'quocTich', headerName: 'Quốc tịch', width: 100 },
    { field: 'loaiDt', headerName: 'Loại ĐT', width: 100 },
    { field: 'sdt', headerName: 'SĐT', width: 120 },
    { field: 'dtdd', headerName: 'ĐT di động', width: 120 },
    { field: 'kenhTuyenDung', headerName: 'Kênh TD', width: 120 },
    { field: 'hoTenNguoiGioiThieu', headerName: 'Người GT', width: 150 },
    { field: 'soTheNguoiGioiThieu', headerName: 'Số thẻ NGT', width: 120 },
    { field: 'donViNguoiGioiThieu', headerName: 'ĐV NGT', width: 120 },
    { field: 'nguyenVong', headerName: 'Nguyện vọng', width: 150 },
    { field: 'trangThai', headerName: 'Trạng thái', width: 150 },
    { field: 'tayNghe', headerName: 'Tay nghề', width: 150 },
    { field: 'phongVanKhac', headerName: 'PV khác', width: 200 },
    { field: 'ketQuaHoSo', headerName: 'KQ Hồ sơ', width: 120, hide: true },
    { field: 'noiDungBoSung', headerName: 'ND Bổ sung', width: 200 },
    {
      field: 'ngayHenPhongVan',
      headerName: 'Ngày hẹn PV',
      width: 120,
      valueFormatter: (params) => formatDate(params.value)
    },
    {
      field: 'ngayDiLamChinhThuc',
      headerName: 'Ngày đi làm',
      width: 120,
      valueFormatter: (params) => formatDate(params.value)
    },
    { field: 'ghiChu', headerName: 'Ghi chú', width: 200 },
    { field: 'ngayTao', headerName: 'Ngày tạo', width: 80, hide: true },
    { field: 'thangTao', headerName: 'Tháng tạo', width: 80, hide: true },
    { field: 'namTao', headerName: 'Năm tạo', width: 80, hide: true },
    { field: 'tinhQQ', headerName: 'Tỉnh QQ', width: 80, hide: true },
    { field: 'huyenQQ', headerName: 'Huyện QQ', width: 80, hide: true },
    { field: 'xaQQ', headerName: 'Xã QQ', width: 80, hide: true },
    { field: 'soNha', headerName: 'Số nhà', width: 150, hide: true },
    { field: 'tinhTT', headerName: 'Tỉnh TT', width: 80, hide: true },
    { field: 'huyenTT', headerName: 'Huyện TT', width: 80, hide: true },
    { field: 'xaTT', headerName: 'Xã TT', width: 80, hide: true },
    { field: 'tinhTT_Moi', headerName: 'Tỉnh TT mới', width: 100, hide: true },
    { field: 'xaTT_Moi', headerName: 'Xã TT mới', width: 100, hide: true },
    { field: 'tinhQQ_Moi', headerName: 'Tỉnh QQ mới', width: 100, hide: true },
    { field: 'xaQQ_Moi', headerName: 'Xã QQ mới', width: 100, hide: true },
    {
      field: 'confirm',
      headerName: 'Xác nhận',
      width: 100,
      valueFormatter: (params) => params.value ? 'Có' : 'Không'
    },
    {
      field: 'daChuyen',
      headerName: 'Đã chuyển',
      width: 100,
      hide: true,
      valueFormatter: (params) => params.value ? 'Có' : 'Không'
    },
  ], [confirmMutation.isPending, selectedCount, headerComponent])

  return (
    <>
      <style>{TABLE_HEADER_STYLE}</style>
      <div className="flex flex-col h-full bg-white relative p-2">
        {(isLoading) && (
          <div className="absolute inset-0 flex items-center justify-center z-50 pointer-events-none">
            <div className="bg-white rounded-lg px-6 py-4 flex flex-col items-center gap-3 shadow-2xl border border-gray-200 pointer-events-auto">
              <Loader2 className="w-10 h-10 animate-spin text-blue-600" />
              <span className="text-sm font-medium text-gray-700">Đang tải...</span>
            </div>
          </div>
        )}
        <div className="relative mb-2 px-0.5">
          <div className="flex gap-4 border-b-2 border-gray-200">
            <button
              onClick={() => setActiveTab('preview')}
              className={`pb-2 px-0.5 text-xs font-semibold transition-all relative ${activeTab === 'preview' ? 'text-blue-600' : 'text-gray-500 hover:text-gray-700'
                }`}
            >
              <span className="flex items-center gap-1.5">
                <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                Hàng chờ
              </span>
              {activeTab === 'preview' && (
                <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-blue-600 rounded-t" />
              )}
            </button>
            <button
              onClick={() => setActiveTab('all')}
              className={`pb-2 px-0.5 text-xs font-semibold transition-all relative ${activeTab === 'all' ? 'text-blue-600' : 'text-gray-500 hover:text-gray-700'
                }`}
            >
              <span className="flex items-center gap-1.5">
                <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>
                Tất cả hồ sơ
              </span>
              {activeTab === 'all' && (
                <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-blue-600 rounded-t" />
              )}
            </button>
            <button
              onClick={() => setActiveTab('confirmed')}
              className={`pb-2 px-0.5 text-xs font-semibold transition-all relative ${activeTab === 'confirmed' ? 'text-blue-600' : 'text-gray-500 hover:text-gray-700'
                }`}
            >
              <span className="flex items-center gap-1.5">
                <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                Đã xác nhận
              </span>
              {activeTab === 'confirmed' && (
                <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-blue-600 rounded-t" />
              )}
            </button>
          </div>
        </div>

        {activeTab === 'preview' ? (
          <PreviewTab
            isActive={activeTab === 'preview'}
            onTransferToMain={(dataList: RecruitmentPreview[]) => {
              if (dataList.length === 1) {
                const data = dataList[0]
                const mapped = {
                  hoTen: data.person_name || '',
                  ngaySinh: data.birthday || '',
                  gioiTinh: data.gender || '',
                  honNhan: data.marriage || '',
                  soCon: data.number_children?.toString() || '',
                  cccd: data.cccd || '',
                  cmnd: data.cmnd || '',
                  ngayCap: data.date_range || '',
                  noiCap: data.id_place || '',
                  diaChi: data.home_address || '',
                  queQuan: data.address_live || '',
                  soNha: data.number_house || '',
                  tinhQQ: data.provinces_id_qq || '',
                  huyenQQ: data.district_id_qq || '',
                  xaQQ: data.ward_id_qq || '',
                  tinhTT: data.provinces_id_tt || '',
                  huyenTT: data.district_id_tt || '',
                  xaTT: data.ward_id_tt || '',
                  tinhQQ_Moi: data.provinces_id_qq_new || '',
                  xaQQ_Moi: data.ward_id_qq_new || '',
                  tinhTT_Moi: data.provinces_id_tt_new || '',
                  xaTT_Moi: data.ward_id_tt_new || '',
                  hocVan: data.education || '',
                  loaiDt: data.type_phone || '',
                  sdt: data.phone || '',
                  dtdd: data.mobile_phone || '',
                  kenhTuyenDung: data.recruitment_channel || '',
                  ghiChu: data.remark || ''
                } as Partial<Recruitment>
                setPrefilledData(mapped)
                setShowAddDialog(true)
              } else {
                toast({
                  title: 'Thông báo',
                  description: `Chức năng chuyển nhiều bản ghi sẽ được cập nhật sau`,
                  variant: 'default'
                })
              }
            }}
          />
        ) : activeTab === 'all' ? (
          <>
            <div className="flex justify-between items-center mb-1 pb-1 gap-2">
              <div className="flex gap-1.5 items-center flex-wrap">
                <ColumnSelector
                  columns={columns}
                  visibleColumns={columnVisibility.visibleColumns}
                  onToggleColumn={columnVisibility.toggleColumn}
                  showSidebar={columnVisibility.showColumnSidebar}
                  sidebarRef={columnVisibility.sidebarRef}
                  buttonRef={columnVisibility.buttonRef}
                  onToggleSidebar={columnVisibility.setShowColumnSidebar}
                />
                <div className="flex gap-1">
                  <Button
                    onClick={handleSearch}
                    size="sm"
                    className="!px-2 !py-1 !h-8 !min-h-8 !min-w-[85px] !text-xs !bg-blue-600 hover:!bg-blue-700 !text-white"
                  >
                    <Search className="h-3.5 w-3.5 mr-1" />
                    Tìm kiếm
                  </Button>
                </div>
                <label className="text-xs whitespace-nowrap">Từ ngày:</label>
                <DatePicker
                  value={fromDate}
                  onValueChange={setFromDate}
                  className="h-8 w-36"
                />
                <label className="text-xs whitespace-nowrap">Đến ngày:</label>
                <DatePicker
                  value={toDate}
                  onValueChange={setToDate}
                  className="h-8 w-36"
                />
                <label className="text-xs whitespace-nowrap">Quét CCCD:</label>
                <input
                  type="text"
                  value={cccdInput}
                  onChange={(e) => setCccdInput(e.target.value)}
                  placeholder="Nhập CCCD hoặc quét mã QR"
                  className="px-2 py-1 border border-gray-300 rounded text-xs h-8 w-64 focus:outline-none focus:ring-1 focus:ring-gray-400 placeholder-gray-400"
                />
                <div className="flex items-center gap-4 ml-4 pl-4 border-l border-gray-300">
                  <div className="flex items-center gap-2">
                    <div className="w-4 h-4 bg-red-100 border border-red-300"></div>
                    <span className="text-xs">Đã xác nhận</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-4 h-4 bg-white border border-gray-300"></div>
                    <span className="text-xs">Chưa xác nhận</span>
                  </div>
                </div>
              </div>
              <div className="flex gap-1.5 items-center">
                <Button
                  onClick={() => setShowAddDialog(true)}
                  size="sm"
                  className="!px-2 !py-1 !h-8 !text-xs !bg-blue-600 hover:!bg-blue-700 !text-white"
                  disabled={!canAdd}
                >
                  <Plus className="h-3.5 w-3.5 mr-1" />
                  Thêm
                </Button>
                <Button
                  onClick={() => { }}
                  size="sm"
                  className="!px-2 !py-1 !h-8 !text-xs !bg-green-600 hover:!bg-green-700 !text-white"
                  disabled={!canExport}
                >
                  <Download className="h-3.5 w-3.5 mr-1" />
                  Xuất Excel
                </Button>
              </div>
            </div>

            {isLoading ? (
              <div className="rounded-lg shadow flex-1 overflow-hidden flex flex-col bg-white border border-gray-200 relative">
                <div className="flex items-center justify-center h-full text-gray-500">
                  <p>Đang tải...</p>
                </div>
              </div>
            ) : (
              <StandardDataTable
                columnDefs={columns}
                rowData={recruitments}
                paginationPageSize={ITEMS_PER_PAGE}
                enableCellTextSelection={true}
                ensureDomOrder={true}
                getRowId={(params) => params.data.id}
                rowSelection={{
                  mode: 'multiRow',
                  checkboxes: true,
                  headerCheckbox: true,
                  enableClickSelection: false,
                  isRowSelectable: isRowSelectable,
                  hideDisabledCheckboxes: false
                }}
                selectionColumnDef={{
                  width: 50,
                  pinned: 'left',
                  lockPosition: 'left',
                  cellClass: 'ag-center-aligned',
                  headerClass: 'ag-center-aligned'
                }}
                onGridReady={(params) => {
                  gridRef.current = params.api
                }}
                onSelectionChanged={(params) => {
                  const selectedRows = params.api.getSelectedRows()
                  setSelectedCount(selectedRows.length)
                }}
                getRowStyle={(params) => {
                  if (params.data?.confirm) {
                    return { backgroundColor: '#fee2e2', color: '#991b1b' }
                  }
                  return undefined
                }}
              />
            )}
          </>
        ) : activeTab === 'confirmed' ? (
          <ConfirmedRecruitmentTab recruitments={recruitments} isLoading={isLoading} onRefresh={refetch} />
        ) : null}
      </div>

      <BlacklistAlertDialog
        open={showBlacklistAlert}
        onOpenChange={setShowBlacklistAlert}
      />

      <WorkingPersonDialog
        open={showWorkingAlert}
        onOpenChange={setShowWorkingAlert}
        data={workingPerson}
        onContinue={() => {
          const parsed = parseQRData(cccdInput)
          if (parsed) {
            setPrefilledData(parsed)
            setCccdInput('')
            setShowAddDialog(true)
          }
          setShowWorkingAlert(false)
        }}
      />

      <AddRecruitmentDialog
        open={showAddDialog}
        onOpenChange={(open) => {
          setShowAddDialog(open)
          if (!open) {
            setPrefilledData(null)
            setIsEditing(false)
          }
        }}
        onSuccess={handleSearch}
        prefilledData={prefilledData}
        isEditing={isEditing}
        readonly={prefilledData?.confirm}
      />

      <DeleteRecruitmentDialog
        open={showDeleteDialog}
        onOpenChange={setShowDeleteDialog}
        data={recruitmentToDelete}
        onSuccess={handleSearch}
      />
    </>
  )
}