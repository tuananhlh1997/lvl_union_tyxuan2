import { useState, useMemo } from 'react'
import { useMedicalPlaces } from './medicalRegisterHooks'
import { Button } from '@/components/ui/button'
import { useToast } from '@/components/ui/use-toast'
import { StandardDataTable, TABLE_HEADER_STYLE } from '@/shared/components'
import type { ColDef } from 'ag-grid-community'
import type { MedicalPlace } from './medicalRegisterApi'
import AddMedicalPlaceDialog from './AddMedicalPlaceDialog'
import EditMedicalPlaceDialog from './EditMedicalPlaceDialog'
import DeleteMedicalPlaceDialog from './DeleteMedicalPlaceDialog'
import { Plus } from 'lucide-react'

const ITEMS_PER_PAGE = 50

export default function MedicalPlacePage() {
  const { toast } = useToast()
  const { data: medicalPlaces = [], refetch } = useMedicalPlaces()
  const [showAddModal, setShowAddModal] = useState(false)
  const [showEditModal, setShowEditModal] = useState(false)
  const [showDeleteModal, setShowDeleteModal] = useState(false)
  const [selectedItem, setSelectedItem] = useState<MedicalPlace | null>(null)

  const handleEdit = (item: MedicalPlace) => {
    setSelectedItem(item)
    setShowEditModal(true)
  }

  const handleDelete = (item: MedicalPlace) => {
    setSelectedItem(item)
    setShowDeleteModal(true)
  }

  const handleRefresh = async () => {
    await refetch()
  }

  const ColumnHeaderComponent = () => (
    <div className="flex items-center justify-center w-full h-full px-1">
      <span className="text-xs font-bold">Thao tác</span>
    </div>
  )

  const columns: ColDef[] = useMemo(() => [
    {
      headerComponent: ColumnHeaderComponent,
      width: 100,
      pinned: 'left',
      cellClass: 'ag-center-aligned',
      headerClass: 'ag-center-aligned',
      cellRenderer: (params: any) => (
        <div className="flex gap-1 justify-center items-center">
          <button onClick={() => handleEdit(params.data)} className="p-1 rounded hover:bg-yellow-100" title="Sửa">
            <svg className="w-4 h-4 text-yellow-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" /></svg>
          </button>
          <button onClick={() => handleDelete(params.data)} className="p-1 rounded hover:bg-red-100" title="Xóa">
            <svg className="w-4 h-4 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
          </button>
        </div>
      ),
    },
    { field: 'medical_Place_ID', headerName: 'Mã Nơi KCB', width: 150, filter: true, pinned: 'left' },
    { field: 'medical_Place_Name', headerName: 'Tên Nơi KCB', width: 300, filter: true },
  ], [])

  return (
    <>
      <style>{TABLE_HEADER_STYLE}</style>
      <div className="flex flex-col h-full bg-white" style={{ paddingTop: '0rem', paddingBottom: '0rem' }}>
        <div className="flex justify-between items-center mb-1 pb-1 gap-2">
          <div className="flex gap-2 items-center">
            <Button
              onClick={() => {
                setSelectedItem(null)
                setShowAddModal(true)
              }}
              size="sm"
              className="!px-3 !py-1 !h-8 !text-xs !bg-blue-600 hover:!bg-blue-700 !text-white"
            >
              <Plus className="h-3.5 w-3.5 mr-1" />
              Thêm Nơi KCB
            </Button>
          </div>
        </div>

        <StandardDataTable
          rowData={medicalPlaces}
          columnDefs={columns}
          paginationPageSize={ITEMS_PER_PAGE}
        />

        <AddMedicalPlaceDialog
          open={showAddModal}
          onOpenChange={setShowAddModal}
          onSuccess={handleRefresh}
        />
        <EditMedicalPlaceDialog
          open={showEditModal}
          onOpenChange={setShowEditModal}
          onSuccess={handleRefresh}
          data={selectedItem}
        />
        <DeleteMedicalPlaceDialog
          open={showDeleteModal}
          onOpenChange={setShowDeleteModal}
          onSuccess={handleRefresh}
          data={selectedItem}
        />
      </div>
    </>
  )
}
