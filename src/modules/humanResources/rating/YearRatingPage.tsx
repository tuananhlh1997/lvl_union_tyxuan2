import { useState, lazy, Suspense, memo } from 'react'
import { Button } from '@/components/ui/button'
import { Combobox } from '@/components/ui/combobox'
import { Input } from '@/components/ui/input'
import { useDepartments, useFactories, useYearRatingByDepartment, useYearRatingByPerson, useYearRatingByFactory } from './hooks'
import { type YearRating } from './api'
import { YearRatingReport } from './YearRatingReport'
import { useSessionStorage } from '@/shared/useSessionStorage'

const PDFViewer = lazy(() => import('@react-pdf/renderer').then(module => ({ default: module.PDFViewer })))

type SearchType = 'department' | 'person' | 'factory'

const YearRatingPage = memo(function YearRatingPage() {
  const [searchType, setSearchType] = useSessionStorage('yearRating_searchType', 'department')
  const [selectedDepartment, setSelectedDepartment] = useSessionStorage('yearRating_department', '')
  const [selectedFactory, setSelectedFactory] = useSessionStorage('yearRating_factory', '')
  const [personId, setPersonId] = useSessionStorage('yearRating_personId', '')
  const [selectedYear, setSelectedYear] = useSessionStorage('yearRating_year', new Date().getFullYear().toString())
  const [shouldLoad, setShouldLoad] = useState(false)

  const { data: departments = [] } = useDepartments()
  const { data: factories = [] } = useFactories()
  
  const deptEnabled = shouldLoad && searchType === 'department'
  const personEnabled = shouldLoad && searchType === 'person'
  const factoryEnabled = shouldLoad && searchType === 'factory'
  
  const { data: departmentRatings = [], isLoading: loadingDept } = useYearRatingByDepartment(selectedDepartment, parseInt(selectedYear), deptEnabled)
  const { data: personRatings = [], isLoading: loadingPerson } = useYearRatingByPerson(personId, parseInt(selectedYear), personEnabled)
  const { data: factoryRatings = [], isLoading: loadingFactory } = useYearRatingByFactory(selectedFactory, parseInt(selectedYear), factoryEnabled)

  const searchOptions = [
    { value: 'department', label: 'Theo đơn vị' },
    { value: 'person', label: 'Theo số thẻ' },
    { value: 'factory', label: 'Theo xưởng' },
  ]

  const departmentOptions = departments.map(dept => ({
    value: dept.department_ID,
    label: dept.department_Name
  }))

  const factoryOptions = factories.map(factory => ({
    value: factory.factory,
    label: factory.factory
  }))

  const yearOptions = Array.from({ length: 10 }, (_, i) => {
    const year = new Date().getFullYear() - i
    return { value: year.toString(), label: year.toString() }
  })

  const handleSearch = () => {
    setShouldLoad(true)
  }

  const getCurrentData = (): YearRating[] => {
    if (searchType === 'department') return departmentRatings
    if (searchType === 'person') return personRatings
    if (searchType === 'factory') return factoryRatings
    return []
  }

  const isLoading = loadingDept || loadingPerson || loadingFactory
  const currentData = getCurrentData()

  const canSearch = () => {
    if (searchType === 'department') return !!selectedDepartment
    if (searchType === 'factory') return !!selectedFactory
    if (searchType === 'person') return !!personId
    return false
  }



  return (
    <div className="flex h-full bg-white" style={{ paddingTop: '0rem', paddingBottom: '0rem' }}>
      {/* Left Panel - Search Controls */}
      <div className="w-64 p-3 border-r border-gray-200 bg-white flex flex-col gap-2">
        <h3 className="text-sm font-semibold mb-1 text-gray-900">Tìm kiếm báo cáo</h3>
        
        <div className="space-y-2">
          <div>
            <label className="block text-xs font-medium mb-1 text-gray-700">Loại tìm kiếm</label>
            <Combobox
              compact
              options={searchOptions}
              value={searchType}
              onValueChange={(value) => {
                setSearchType(value as SearchType)
                setShouldLoad(false)
                setSelectedDepartment('')
                setSelectedFactory('')
                setPersonId('')
              }}
              placeholder="Chọn loại..."
            />
          </div>
          
          <div>
            <label className="block text-xs font-medium mb-1 text-gray-700">Năm</label>
            <Combobox
              compact
              options={yearOptions}
              value={selectedYear}
              onValueChange={(value) => { setSelectedYear(value); setShouldLoad(false) }}
              placeholder="Năm..."
            />
          </div>
          
          {searchType === 'department' && (
            <div>
              <label className="block text-xs font-medium mb-1 text-gray-700">Đơn vị</label>
              <Combobox
                compact
                options={departmentOptions}
                value={selectedDepartment}
                onValueChange={(value) => { setSelectedDepartment(value); setShouldLoad(false) }}
                placeholder="Chọn đơn vị..."
              />
            </div>
          )}
          
          {searchType === 'person' && (
            <div>
              <label className="block text-xs font-medium mb-1 text-gray-700">Số thẻ</label>
              <Input
                type="text"
                placeholder="Nhập số thẻ..."
                value={personId}
                onChange={(e) => { setPersonId(e.target.value); setShouldLoad(false) }}
                className="text-xs h-8"
              />
            </div>
          )}
          
          {searchType === 'factory' && (
            <div>
              <label className="block text-xs font-medium mb-1 text-gray-700">Xưởng</label>
              <Combobox
                compact
                options={factoryOptions}
                value={selectedFactory}
                onValueChange={(value) => { setSelectedFactory(value); setShouldLoad(false) }}
                placeholder="Chọn xưởng..."
              />
            </div>
          )}
          
          <Button 
            onClick={handleSearch} 
            size="sm"
            className="w-full !px-2 !py-1 !h-8 !text-xs !bg-blue-600 hover:!bg-blue-700 !text-white mt-2"
            disabled={!canSearch() || isLoading}
          >
            {isLoading ? 'Đang tải...' : 'Tìm kiếm'}
          </Button>
        </div>
      </div>

      {/* Right Panel - PDF Report */}
      <div className="flex-1 p-2 flex flex-col">
        {isLoading && shouldLoad ? (
          <div className="flex items-center justify-center h-full text-gray-500">
            <div className="text-center">
              <div className="animate-spin rounded-full h-16 w-16 border-b-4 border-blue-600 mx-auto mb-4"></div>
              <p className="text-lg font-semibold text-gray-800 mb-2">Đang tải dữ liệu...</p>
              <p className="text-sm text-gray-600">Vui lòng chờ trong giây lát</p>
            </div>
          </div>
        ) : shouldLoad && currentData.length > 0 ? (
          <div className="h-full">
            <div className="h-full border rounded-lg border-gray-200">
              <Suspense fallback={
                <div className="flex items-center justify-center h-full">
                  <div className="text-center">
                    <div className="animate-spin rounded-full h-16 w-16 border-b-4 border-purple-600 mx-auto mb-4"></div>
                    <p className="text-lg font-semibold text-gray-800 mb-2">Đang tạo PDF...</p>
                    <p className="text-sm text-gray-600 mb-1">Vui lòng chờ trong giây lát</p>
                    <p className="text-xs text-gray-500">Quá trình này có thể mất vài phút với dữ liệu lớn</p>
                  </div>
                </div>
              }>
                <PDFViewer width="100%" height="100%">
                  <YearRatingReport 
                    data={currentData} 
                    year={parseInt(selectedYear)}
                    department={searchType === 'department' ? 
                      departments.find(d => d.department_ID === selectedDepartment)?.department_Name : undefined}
                    searchType={searchType}
                  />
                </PDFViewer>
              </Suspense>
            </div>
          </div>
        ) : shouldLoad && currentData.length === 0 ? (
          <div className="flex items-center justify-center h-full text-gray-500">
            Không có dữ liệu để hiển thị
          </div>
        ) : (
          <div className="flex items-center justify-center h-full text-gray-500">
            Vui lòng chọn điều kiện tìm kiếm và nhấn "Tìm kiếm" để xem báo cáo
          </div>
        )}
      </div>
    </div>
  )
})

export default YearRatingPage
