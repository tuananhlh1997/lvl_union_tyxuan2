import React, { useState, useEffect, useRef, useMemo } from 'react'
import { Table, Button, Input, Drawer, Form, App, Popconfirm, Pagination, Empty, Tag, Switch, Select, Tooltip, Spin } from 'antd'
import { Plus, Search, Pencil, Trash2, Lock, Unlock, RefreshCw, Users, ShieldCheck, Download } from 'lucide-react'
import dayjs from 'dayjs'
import { useUsers, useRoles, useRegisterUser, useUpdateUser, useDeleteUser, useToggleLockUser } from './hooks'
import { type User } from './api'
import { useAuthStore } from '@/modules/auth/authStore'
import { useCurrentUserPermissions } from '@/modules/system/permission/hooks'
import { useLanguage } from '@/shared/i18n/useLanguage'
import { useColumnVisibility } from '@/shared/components/ColumnVisibility'
import { renderSearchFilter, renderInstantFilter } from '@/shared/utils/tableHelpers'
import CDDrawer from '@/modules/CONGDOAN/shared/CDDrawer'

const THEME_COLOR = '#1677ff'

export default function UserPage() {
  const { t } = useLanguage()
  const currentUser = useAuthStore((s) => s.user)
  const { data: permissions } = useCurrentUserPermissions('HT-ND')
  const { message } = App.useApp()
  const [form] = Form.useForm()

  const canAdd = permissions?.canAdd ?? true
  const canEdit = permissions?.canEdit ?? true
  const canDelete = permissions?.canDelete ?? true
  const canExport = permissions?.canExport ?? true

  const [tableBodyHeight, setTableBodyHeight] = useState<number>(400)
  const tableWrapperRef = useRef<HTMLDivElement>(null)

  const [searchText, setSearchText] = useState('')
  const [currentPage, setCurrentPage] = useState(1)
  const [pageSize, setPageSize] = useState(50)
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [editingRecord, setEditingRecord] = useState<User | null>(null)
  const [tableFilters, setTableFilters] = useState<Record<string, any>>({})

  useEffect(() => {
    const el = tableWrapperRef.current
    if (!el) return
    const observer = new ResizeObserver(() => setTableBodyHeight(el.clientHeight))
    observer.observe(el)
    setTableBodyHeight(el.clientHeight)
    return () => observer.disconnect()
  }, [])

  const { data: usersList = [], isLoading, refetch } = useUsers()
  const { data: rolesList = [] } = useRoles()

  const createMutation = useRegisterUser()
  const updateMutation = useUpdateUser()
  const deleteMutation = useDeleteUser()
  const toggleLockMutation = useToggleLockUser()

  const allRoles = rolesList.map((r: any) => ({
    label: r.roleName,
    value: r.roleId
  }))

  const roleMap = useMemo(() => {
    const map: Record<string, string> = {}
    rolesList.forEach(r => {
      map[r.roleId] = r.roleName
    })
    return map
  }, [rolesList])

  const filtered = usersList.filter((e: User) => {
    const matchesSearch =
      (e.userId || '').toLowerCase().includes(searchText.toLowerCase()) ||
      (e.fullName || '').toLowerCase().includes(searchText.toLowerCase())
    if (!matchesSearch) return false

    return Object.entries(tableFilters).every(([key, values]) => {
      if (!values || values.length === 0) return true
      return values.includes(String(e[key as keyof User] || ''))
    })
  })

  const openCreate = () => {
    setEditingRecord(null)
    form.resetFields()
    form.setFieldsValue({ isAdmin: false, isLock: false })
    setIsModalOpen(true)
  }

  const openEdit = (record: User) => {
    setEditingRecord(record)
    form.setFieldsValue({
      userId: record.userId,
      fullName: record.fullName,
      isAdmin: record.isAdmin,
      isLock: record.isLock,
      roles: record.roles ? record.roles.split(',').map(s => s.trim()).filter(Boolean) : []
    })
    setIsModalOpen(true)
  }

  const closeModal = () => {
    setIsModalOpen(false)
    setEditingRecord(null)
    form.resetFields()
  }

  const handleSubmit = async () => {
    try {
      const values = await form.validateFields()
      const payload = {
        ...values,
        roles: Array.isArray(values.roles) ? values.roles.join(',') : values.roles,
        createUser: currentUser?.userId || ''
      }

      if (editingRecord) {
        updateMutation.mutate({ userId: editingRecord.userId, data: payload }, {
          onSuccess: () => {
            message.success('Cập nhật thành công')
            closeModal()
          },
          onError: (err: any) => {
            message.error(err?.response?.data?.messageVi || 'Cập nhật thất bại')
          }
        })
      } else {
        createMutation.mutate({ ...payload, password: '123' }, {
          onSuccess: () => {
            message.success('Thêm mới thành công')
            closeModal()
          },
          onError: (err: any) => {
            message.error(err?.response?.data?.messageVi || 'Thêm mới thất bại')
          }
        })
      }
    } catch (_) { }
  }

  const handleToggleLock = (record: User, e: React.MouseEvent) => {
    e.stopPropagation()
    toggleLockMutation.mutate({ userId: record.userId, isLock: !record.isLock }, {
      onSuccess: () => {
        message.success(record.isLock ? 'Mở khóa thành công' : 'Khóa thành công')
      },
      onError: (err: any) => {
        message.error(err?.response?.data?.messageVi || 'Thao tác thất bại')
      }
    })
  }

  const columns = [
    (canEdit || canDelete) && {
      title: t.union.common.actions, key: 'actions', width: 100, align: 'center' as const, fixed: 'left' as const,
      render: (_: any, record: User) => (
        <div className="flex items-center justify-center gap-2">
          {canEdit && (
            <Tooltip title="Sửa" mouseEnterDelay={0.2} arrow={false}>
              <Button type="text" size="small" icon={<Pencil size={14} strokeWidth={2} />}
                style={{ color: '#d97706' }}
                className="hover:!text-[#b45309] hover:bg-amber-50 h-7 w-7 flex items-center justify-center rounded-md transition-colors"
                onClick={(e) => { e.stopPropagation(); openEdit(record); }} />
            </Tooltip>
          )}
          {canEdit && (
            <Popconfirm
              title={record.isLock ? "Mở khóa tài khoản" : "Khóa tài khoản"}
              description={`Bạn có chắc muốn ${record.isLock ? 'mở khóa' : 'khóa'} tài khoản này?`}
              onConfirm={(e) => handleToggleLock(record, e as any)}
              onCancel={(e) => e?.stopPropagation()}
              okText="Đồng ý"
              cancelText="Hủy"
            >
              <Tooltip title={record.isLock ? 'Mở khóa' : 'Khóa'} mouseEnterDelay={0.2} arrow={false}>
                <Button type="text" size="small" icon={record.isLock ? <Unlock size={14} strokeWidth={2} /> : <Lock size={14} strokeWidth={2} />}
                  style={{ color: record.isLock ? '#16a34a' : '#2563eb' }}
                  className="hover:bg-gray-100 h-7 w-7 flex items-center justify-center rounded-md transition-colors"
                  onClick={(e) => e.stopPropagation()} />
              </Tooltip>
            </Popconfirm>
          )}
          {canDelete && (
            <Popconfirm
              title={t.union.common.confirmDelete}
              description={`Xóa người dùng "${record.fullName}"?`}
              onConfirm={(e) => { e?.stopPropagation(); deleteMutation.mutate(record.userId, { onSuccess: () => message.success(t.union.common.deleteSuccess) }) }}
              onCancel={(e) => e?.stopPropagation()}
              okText={t.union.common.delete}
              cancelText={t.union.common.cancel}
              okButtonProps={{ danger: true }}
            >
              <Tooltip title="Xóa" mouseEnterDelay={0.2} arrow={false}>
                <Button type="text" size="small" icon={<Trash2 size={14} strokeWidth={2} />}
                  style={{ color: '#1677ff' }}
                  className="hover:!text-[#be123c] hover:bg-blue-50 h-7 w-7 flex items-center justify-center rounded-md transition-colors"
                  onClick={(e) => e.stopPropagation()} />
              </Tooltip>
            </Popconfirm>
          )}
        </div>
      ),
    },
    {
      title: 'Mã NV', dataIndex: 'userId', key: 'userId', width: 100, fixed: 'left' as const,
      sorter: (a: User, b: User) => a.userId.localeCompare(b.userId),
      ...renderSearchFilter('Tìm mã...'),
      render: (text: string) => text,
    },
    {
      title: 'Họ và tên', dataIndex: 'fullName', key: 'fullName', width: 250,
      sorter: (a: User, b: User) => (a.fullName || '').localeCompare(b.fullName || ''),
      ...renderSearchFilter('Tìm tên...'),
      render: (text: string) => text,
    },
    {
      title: 'Vai trò', dataIndex: 'roles', key: 'roles', width: 200,
      render: (text: string) => {
        if (!text) return '—'
        const badges = text.split(',').map(role => role.trim())
        return (
          <div className="flex flex-wrap gap-1">
            {badges.map(b => (
              <span key={b} className="text-[11px] font-bold text-gray-600 bg-gray-100 px-1.5 py-0.5 rounded leading-none">
                {roleMap[b] || b}
              </span>
            ))}
          </div>
        )
      },
    },
    {
      title: 'Quản trị viên', dataIndex: 'isAdmin', key: 'isAdmin', width: 120, align: 'center' as const,
      ...renderInstantFilter([{ text: 'Admin', value: 'true' }, { text: 'User', value: 'false' }]),
      render: (val: boolean) => val ? (
        <Tag icon={<ShieldCheck size={11} />} color="success" className="m-0 border-0 bg-blue-50 text-blue-600 font-semibold px-2 py-0.5 rounded text-[11px]">{t.home.admin.toUpperCase()}</Tag>
      ) : <span className="text-gray-400 text-[11px]">—</span>,
    },
    {
      title: 'Trạng thái', dataIndex: 'isLock', key: 'isLock', width: 120, align: 'center' as const,
      render: (val: boolean) => val ? (
        <Tag icon={<Lock size={11} />} color="error" className="m-0 border-0 bg-red-50 text-red-600 font-semibold px-2 py-0.5 rounded text-[11px]">{t.home.locked}</Tag>
      ) : (
        <Tag icon={<Unlock size={11} />} color="processing" className="m-0 border-0 bg-blue-50 text-blue-600 font-medium px-2 py-0.5 rounded text-[11px]">{t.home.active}</Tag>
      ),
    },
    {
      title: 'Đăng nhập cuối', dataIndex: 'loginDate', key: 'loginDate', width: 160, align: 'center' as const,
      render: (text: string) => text ? dayjs(text).format('DD/MM/YYYY HH:mm') : '—',
    },
  ]

  const { visibleColumns, renderVisibilityControl } = useColumnVisibility(columns.filter(Boolean) as any)

  const tableColumns = visibleColumns.map(col => col)

  const totalWidth = visibleColumns.reduce((acc, col) => acc + (parseFloat(String(col.width)) || 150), 0)

  const isPending = createMutation.isPending || updateMutation.isPending
  const formValues = Form.useWatch([], form)

  const isChanged = useMemo(() => {
    if (!formValues) return false
    if (editingRecord) {
      return (
        formValues.fullName?.trim() !== editingRecord.fullName?.trim() ||
        formValues.isAdmin !== editingRecord.isAdmin ||
        formValues.isLock !== editingRecord.isLock ||
        (Array.isArray(formValues.roles) ? formValues.roles.join(',') : formValues.roles) !== (editingRecord.roles || '')
      )
    }
    return !!formValues.userId?.trim() && !!formValues.fullName?.trim()
  }, [formValues, editingRecord])

  return (
    <div className="flex flex-col h-full bg-white relative overflow-hidden font-sans text-gray-900">
      <div className="shrink-0 px-4 flex items-center border-b border-gray-200 bg-white z-10" style={{ minHeight: 44 }}>
        <div className="flex-1" />
        <div className="flex items-center gap-2">
          {renderVisibilityControl()}
          <Input
            placeholder="Tìm mã NV, họ tên..."
            prefix={<Search size={14} className="text-gray-400" />}
            value={searchText}
            onChange={e => setSearchText(e.target.value)}
            allowClear variant="filled"
            className="w-[200px] h-[30px] text-[12px]"
          />
          <Button type="text" size="small" icon={<RefreshCw size={14} className={isLoading ? 'animate-spin' : ''} />}
            className="h-[30px] text-[12px] text-gray-500 hover:text-gray-700 px-2"
            onClick={() => refetch()}>
            {t.union.common.reload}
          </Button>
          {canExport && (
            <Button size="small" icon={<Download size={14} />}
              className="h-[30px] px-3 text-[12px]"
              onClick={() => {
                import('@/shared/utils/excelExport').then(({ downloadExcel }) => {
                  const exportColumns = visibleColumns.filter(c => c.key !== 'actions').map(c => ({ headerName: String(c.title), field: String(c.dataIndex || c.key), width: 25 }))
                  const exportData = filtered.map((item: User) => ({
                    ...item,
                    isAdmin: item.isAdmin ? 'Có' : 'Không',
                    isLock: item.isLock ? 'Bị khóa' : 'Hoạt động',
                    loginDate: item.loginDate ? dayjs(item.loginDate).format('DD/MM/YYYY HH:mm') : ''
                  }))
                  downloadExcel(exportData, exportColumns, 'Danh_Sach_Nguoi_Dung', { sheetName: 'Users' })
                })
              }}>
              Xuất Excel
            </Button>
          )}
          {canAdd && (
            <Button type="primary" size="small" icon={<Plus size={14} />}
              className="h-[30px] px-3 text-[12px] ml-1"
              style={{ background: THEME_COLOR, borderColor: THEME_COLOR }}
              onClick={openCreate}>
              {t.union.common.add}
            </Button>
          )}
        </div>
      </div>

      <div ref={tableWrapperRef} className="flex-1 min-h-0 bg-white relative">
        {isLoading ? (
          <div className="h-full flex items-center justify-center">
            <Spin tip={t.union.common.loading || 'Đang tải...'} size="large" />
          </div>
        ) : filtered.length > 0 ? (
          <Table
            columns={tableColumns}
            dataSource={filtered.slice((currentPage - 1) * pageSize, currentPage * pageSize)}
            rowKey={(record) => record.userId}
            loading={false}
            size="small"
            pagination={false}
            scroll={{ x: totalWidth, y: Math.max(tableBodyHeight - 47, 100) }}
            style={{ ['--category-scroll-y' as string]: `${Math.max(tableBodyHeight - 47, 100)}px` }}
            bordered
            className="category-table"
            rowClassName="group cursor-pointer"
            onRow={(record) => ({ onClick: () => canEdit && openEdit(record) })}
            onChange={(_pagination, filters) => setTableFilters(filters as any)}
            locale={{ emptyText: ' ' }}
          />
        ) : (
          <div className="h-full flex flex-col items-center justify-center">
            <Empty description="Không có dữ liệu" />
          </div>
        )}
      </div>

      <div className="shrink-0 px-4 py-1.5 bg-white border-t border-gray-200 flex items-center justify-between z-10">
        <div className="flex items-center gap-2 text-[13px] text-gray-400">
          <Users size={14} />
          <span>
            {t.union.common.showing}{' '}
            <strong className="text-gray-700">
              {filtered.length > 0 ? Math.min((currentPage - 1) * pageSize + 1, filtered.length) : 0}-
              {Math.min(currentPage * pageSize, filtered.length)}
            </strong>{' '}
            {t.union.common.of} <strong className="text-gray-700">{filtered.length}</strong>
          </span>
        </div>
        <Pagination
          current={currentPage}
          pageSize={pageSize}
          total={filtered.length}
          pageSizeOptions={['50', '100', '200', '500']}
          showSizeChanger
          size="small"
          onChange={(p, s) => { setCurrentPage(p); setPageSize(s); }}
          className="custom-pagination"
        />
      </div>

      <CDDrawer
        title={editingRecord ? t.union.common.edit : t.union.common.add}
        open={isModalOpen}
        onClose={closeModal}
        loading={isPending}
        submitDisabled={!isChanged}
        onSubmit={handleSubmit}
        width={450}
      >
        <div className="flex flex-col h-full cd-drawer-form">
          <div className="flex-1 overflow-y-auto min-h-0 pr-1 -mr-1">
            <Form form={form} layout="vertical" preserve={false} requiredMark={false}>
              <Form.Item
                name="userId"
                label={<span className="text-[12px] font-semibold text-gray-600">{t.user.userCode} <span className="text-red-500">*</span></span>}
                rules={[{ required: true, message: t.auth.emptyUsername }]}
              >
                <Input
                  disabled={!!editingRecord}
                  placeholder="VD: NV001..."
                  style={{ background: editingRecord ? '#f9fafb' : undefined }}
                  className="text-[13px] rounded-lg"
                  variant="filled"
                />
              </Form.Item>

              <Form.Item
                name="fullName"
                label={<span className="text-[12px] font-semibold text-gray-600">{t.user.fullName} <span className="text-red-500">*</span></span>}
                rules={[{ required: true, message: t.auth.fillAllFields }]}
              >
                <Input placeholder="Nhập tên người dùng" className="text-[13px] rounded-lg" variant="filled" />
              </Form.Item>

              <Form.Item
                name="roles"
                label={<span className="text-[12px] font-semibold text-gray-600">{t.user.roles}</span>}
              >
                <Select
                  mode="multiple"
                  placeholder="Chọn quyền..."
                  allowClear
                  options={allRoles}
                  className="text-[13px]"
                  variant="filled"
                />
              </Form.Item>

              <div className="flex gap-8 py-2">
                <Form.Item name="isAdmin" valuePropName="checked" label={<span className="text-[12px] font-semibold text-gray-600">{t.user.isAdmin}</span>}>
                  <Switch checkedChildren="ADMIN" unCheckedChildren="USER" />
                </Form.Item>
                <Form.Item name="isLock" valuePropName="checked" label={<span className="text-[12px] font-semibold text-gray-600">{t.user.status}</span>}>
                  <Switch
                    checkedChildren={t.home.locked}
                    unCheckedChildren={t.home.active}
                    className="bg-blue-500 [&.ant-switch-checked]:bg-red-500"
                  />
                </Form.Item>
              </div>
            </Form>
          </div>
        </div>
      </CDDrawer>
    </div>
  )
}
