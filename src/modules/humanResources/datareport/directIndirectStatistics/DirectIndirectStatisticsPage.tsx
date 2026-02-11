import { useState, useMemo, useEffect, useRef, useCallback, memo } from 'react'
import { useDirectIndirectStatisticsSearch, useGetReportTypes } from './hooks'
import { useCurrentUserPermissions } from '@/modules/system/permission/hooks'
import { Button } from '@/components/ui/button'
import { useToast } from '@/components/ui/use-toast'
import { StandardDataTable, TABLE_HEADER_STYLE, ColumnSelector } from '@/shared/components'
import type { ColDef } from 'ag-grid-community'
import type { DirectIndirectStatisticsItem } from './api'
import { useColumnVisibility } from '@/shared/hooks'
import { Combobox } from '@/components/ui/combobox'
import { DatePicker } from '@/components/ui/date_picker'
import { Plus, Download, Search, Loader2, Pin } from 'lucide-react'
import { exportToExcel } from '@/shared/utils/excelExport'
import { Workbook } from 'exceljs'
import { useExcelConfigStore } from '@/shared/utils/excelConfigStore'
import { Checkbox } from '@/components/ui/checkbox'
import { Label } from '@/components/ui/label'
import GetStatisticsDialog from './GetStatisticsDialog'

const ITEMS_PER_PAGE = 50

const MemoizedStandardDataTable = memo(StandardDataTable)

export default function DirectIndirectStatisticsPage() {
  const { toast } = useToast()
  const searchMutation = useDirectIndirectStatisticsSearch()
  const { data: reportTypesData } = useGetReportTypes()

  const [isExporting, setIsExporting] = useState(false)
  const { data: permissions } = useCurrentUserPermissions('BC-TKTTGT')

  const [data, setData] = useState<DirectIndirectStatisticsItem[]>([])
  const [selectedType, setSelectedType] = useState<string>("")
  const [selectedDate, setSelectedDate] = useState<string>(new Date().toISOString().split('T')[0])
  const [isWork, setIsWork] = useState<boolean>(true)
  const [showGetDialog, setShowGetDialog] = useState(false)

  const gridRef = useRef<any>(null)

  const columnVisibility = useColumnVisibility({
    defaultVisibleColumns: ['khu', 'x_MA_', 'department_Name', 'cntructiep', 'ptcntructiep', 'cngiantiep', 'ptcngiantiep', 'tongcn', 'xuongtenhoa']
  })

  const canExport = permissions?.can_Export ?? false

  useEffect(() => {
    if (searchMutation.data?.data) {
      console.log('searchMutation.data updated:', searchMutation.data.data);
      const rawData = searchMutation.data.data;

      if (selectedType === '1') {
        setData(rawData);
      } else {
        let lastKhu = '';
        let lastXMa = '';

        const processedData = rawData.map(item => {
          const newItem = { ...item };

          if (!newItem.khu && lastKhu) {
            newItem.khu = lastKhu;
          } else if (newItem.khu) {
            lastKhu = newItem.khu;
          }

          if (!newItem.x_MA_ && lastXMa) {
            newItem.x_MA_ = lastXMa;
          } else if (newItem.x_MA_) {
            lastXMa = newItem.x_MA_;
          }

          return newItem;
        });
        setData(processedData);
      }
    }
  }, [searchMutation.data, selectedType])

  // Set default selected type when options are loaded
  useEffect(() => {
    if (reportTypesData?.data && reportTypesData.data.length > 0 && !selectedType) {
      setSelectedType(String(reportTypesData.data[0].key))
    }
  }, [reportTypesData])

  // Clear data and update visible columns when selectedType changes
  useEffect(() => {
    setData([])

    if (selectedType === '1') {
      columnVisibility.setVisibleColumns(new Set(['khu', 'x_MA_', 'department_Name', 'cntructiep', 'ptcntructiep', 'cngiantiep', 'ptcngiantiep', 'tongcn', 'xuongtenhoa']))
    } else if (selectedType === '2' || selectedType === '3') {
      columnVisibility.setVisibleColumns(new Set(['person_Serial_Key', 'person_Name', 'date_Come_In', 'gender', 'education_Name', 'position_ID', 'department_ID', 'factory', 'signing_Date', 'expiration_Date', 'namThamNien', 'thangThamNien', 'job_Serial_Key', 'job_Name', 'loai_TTCV', 'job_Toxic']))
    }
  }, [selectedType])

  const handleGridReady = useCallback((params: any) => {
    gridRef.current = params.api
  }, [])

  const handleSearch = async () => {
    if (!selectedType) {
      toast({
        title: 'Lỗi',
        description: 'Vui lòng chọn loại báo cáo',
        variant: 'destructive',
      })
      return
    }

    try {
      const dateObj = new Date(selectedDate);
      const isoDate = dateObj.toISOString();

      await searchMutation.mutateAsync({
        typeReport: Number(selectedType),
        ngayXet: isoDate,
        isWork: isWork
      })
    } catch (err) {
      toast({
        title: 'Lỗi',
        description: 'Tìm kiếm thất bại',
        variant: 'destructive',
      })
    }
  }

  const handleExportExcel = async () => {
    if (data.length === 0) {
      toast({
        title: 'Lỗi',
        description: 'Không có dữ liệu để xuất',
        variant: 'destructive',
      })
      return
    }

    setIsExporting(true)
    try {
      const workbook = new Workbook();
      const worksheet = workbook.addWorksheet('Thống kê');

      // 3. Add Data
      if (selectedType === '1') {
        // Define columns width for Type 1
        worksheet.columns = [
          { width: 5 }, // STT
          { width: 10 }, // Khu
          { width: 25 }, // Xưởng
          { width: 45 }, // Đơn Vị
          { width: 15 }, // CN TT Count
          { width: 10 }, // CN TT %
          { width: 15 }, // CN GT Count
          { width: 10 }, // CN GT %
          { width: 15 }, // Tổng
        ];

        // 1. Add Title
        const titleRow = worksheet.getRow(1);
        titleRow.height = 40;
        worksheet.mergeCells('A1:I1');
        titleRow.getCell(1).value = 'BẢNG THỐNG KÊ CÔNG NHÂN VIÊN THAM GIA CÔNG VIỆC\nTRỰC TIẾP-GIÁN TIẾP KHU B';
        titleRow.getCell(1).alignment = { vertical: 'middle', horizontal: 'center', wrapText: true };
        titleRow.getCell(1).font = { bold: true, size: 14, name: 'Times New Roman', color: { argb: 'FF0000FF' } };

        // 2. Add Headers
        // Row 2: Group Headers
        const headerRow1 = worksheet.getRow(2);
        headerRow1.height = 30;

        headerRow1.getCell(1).value = 'STT';
        headerRow1.getCell(2).value = 'Khu';
        headerRow1.getCell(3).value = 'Xưởng';
        headerRow1.getCell(4).value = 'Đơn Vị';
        headerRow1.getCell(5).value = '直接人工\nCông nhân trực tiếp';
        headerRow1.getCell(7).value = '直接人工\nCông nhân gián tiếp';
        headerRow1.getCell(9).value = 'Tổng số CN';

        // Merge Down for single columns
        worksheet.mergeCells('A2:A3'); // STT
        worksheet.mergeCells('B2:B3'); // Khu
        worksheet.mergeCells('C2:C3'); // Xưởng
        worksheet.mergeCells('D2:D3'); // Đơn Vị
        worksheet.mergeCells('I2:I3'); // Tổng số CN

        // Merge Across for group headers
        worksheet.mergeCells('E2:F2'); // Direct Labor
        worksheet.mergeCells('G2:H2'); // Indirect Labor

        // Row 3: Child Headers
        const headerRow2 = worksheet.getRow(3);
        headerRow2.height = 30;

        headerRow2.getCell(5).value = '人數 Số lượng';
        headerRow2.getCell(6).value = '%';
        headerRow2.getCell(7).value = '人數 Số lượng';
        headerRow2.getCell(8).value = '%';

        // Apply styles to headers
        [headerRow1, headerRow2].forEach(row => {
          row.eachCell((cell) => {
            cell.alignment = { vertical: 'middle', horizontal: 'center', wrapText: true };
            cell.font = { bold: true, size: 11, name: 'Times New Roman' };
            cell.border = {
              top: { style: 'thin' },
              left: { style: 'thin' },
              bottom: { style: 'thin' },
              right: { style: 'thin' }
            };
            cell.fill = {
              type: 'pattern',
              pattern: 'solid',
              fgColor: { argb: 'FFFFFFFF' } // White background
            };
          });
        });

        data.forEach((item, index) => {
          const rowData = [
            index + 1,
            item.khu,
            item.x_MA_,
            item.department_Name,
            item.cntructiep ?? 0,
            item.ptcntructiep ?? '0%',
            item.cngiantiep ?? 0,
            item.ptcngiantiep ?? '0%',
            item.tongcn ?? 0
          ];
          const row = worksheet.addRow(rowData);

          row.eachCell((cell) => {
            cell.font = { name: 'Times New Roman', size: 11 };
            cell.border = {
              top: { style: 'thin' },
              left: { style: 'thin' },
              bottom: { style: 'thin' },
              right: { style: 'thin' }
            };
            cell.alignment = { vertical: 'middle', wrapText: true };
          });

          // Center specific columns
          row.getCell(1).alignment = { vertical: 'middle', horizontal: 'center' }; // STT
          row.getCell(2).alignment = { vertical: 'middle', horizontal: 'center' }; // Khu
          row.getCell(5).alignment = { vertical: 'middle', horizontal: 'right' }; // Count
          row.getCell(6).alignment = { vertical: 'middle', horizontal: 'right' }; // %
          row.getCell(7).alignment = { vertical: 'middle', horizontal: 'right' }; // Count
          row.getCell(8).alignment = { vertical: 'middle', horizontal: 'right' }; // %
          row.getCell(9).alignment = { vertical: 'middle', horizontal: 'right' }; // Total
        });

        const buffer = await workbook.xlsx.writeBuffer();
        const blob = new Blob([buffer], {
          type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
        })
        const url = URL.createObjectURL(blob)
        const link = document.createElement('a')
        link.href = url
        link.download = `TK_TrucTiep_GianTiep_${new Date().toISOString().slice(0, 10)}.xlsx`
        document.body.appendChild(link)
        link.click()
        document.body.removeChild(link)
        URL.revokeObjectURL(url)

        toast({
          title: 'Thành công',
          description: 'Xuất Excel thành công',
          variant: 'success',
        })
      } else {
        // For Type 2 and 3 (Detailed Lists) - Use standard exportToExcel
        const dataWithSTT = data.map((item, index) => ({
          stt: index + 1,
          ...item
        }))

        const columnsData = [
          { field: 'stt', headerName: 'STT', width: 60 },
          { field: 'person_Serial_Key', headerName: 'Mã số', width: 100 },
          { field: 'person_Name', headerName: 'Họ tên', width: 200 },
          { field: 'date_Come_In', headerName: 'Ngày vào', width: 120, valueFormatter: (val: any) => val ? new Date(val).toLocaleDateString('vi-VN') : '' },
          { field: 'gender', headerName: 'Giới tính', width: 80 },
          { field: 'education_Name', headerName: 'Học vấn', width: 100 },
          { field: 'position_ID', headerName: 'Chức vụ', width: 100 },
          { field: 'department_ID', headerName: 'Bộ phận', width: 150 },
          { field: 'factory', headerName: 'Xưởng', width: 100 },
          { field: 'signing_Date', headerName: 'Ngày ký', width: 120, valueFormatter: (val: any) => val ? new Date(val).toLocaleDateString('vi-VN') : '' },
          { field: 'expiration_Date', headerName: 'Ngày hết hạn', width: 120, valueFormatter: (val: any) => (val && !val.startsWith('0001')) ? new Date(val).toLocaleDateString('vi-VN') : '' },
          { field: 'namThamNien', headerName: 'Thâm niên (năm)', width: 120 },
          { field: 'thangThamNien', headerName: 'Thâm niên (tháng)', width: 120 },
          { field: 'job_Serial_Key', headerName: 'Mã CV', width: 100 },
          { field: 'job_Name', headerName: 'Tên công việc', width: 250 },
          { field: 'loai_TTCV', headerName: 'Loại', width: 100 },
          { field: 'job_Toxic', headerName: 'Độc hại', width: 100 },
        ]

        const savedConfig = useExcelConfigStore.getState().config

        const buffer = await exportToExcel(dataWithSTT, columnsData, 'Thống kê chi tiết', {
          ...savedConfig,
          sheetName: 'Thống kê',
        })

        const blob = new Blob([buffer], {
          type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
        })
        const url = URL.createObjectURL(blob)
        const link = document.createElement('a')
        link.href = url
        link.download = `TK_ChiTiet_${new Date().toISOString().slice(0, 10)}.xlsx`
        document.body.appendChild(link)
        link.click()
        document.body.removeChild(link)
        URL.revokeObjectURL(url)

        toast({
          title: 'Thành công',
          description: 'Xuất Excel thành công',
          variant: 'success',
        })
      }
    } catch (err) {
      console.error('Export error:', err)
      toast({
        title: 'Lỗi',
        description: 'Xuất Excel thất bại',
        variant: 'destructive',
      })
    } finally {
      setIsExporting(false)
    }
  }

  const columns: ColDef[] = useMemo(() => {
    if (selectedType === '1') {
      const cols: any[] = [
        {
          headerName: 'STT',
          headerClass: 'ag-center-aligned merged-group-header',
          pinned: 'left',
          marryChildren: true,
          children: [
            {
              headerName: '',
              width: 60,
              pinned: 'left',
              cellClass: 'ag-center-aligned',
              headerClass: 'ag-center-aligned merged-child-header',
              valueGetter: (params: any) => {
                return params.node.rowIndex + 1;
              },
              sortable: false,
              filter: false
            }
          ]
        },
        {
          headerName: 'Khu',
          headerClass: 'ag-center-aligned merged-group-header',
          pinned: 'left',
          hide: true,
          marryChildren: true,
          children: [
            {
              headerName: '',
              field: 'khu',
              width: 80,
              filter: true,
              pinned: 'left',
              cellClass: 'ag-center-aligned',
              headerClass: 'ag-center-aligned merged-child-header',
              rowSpan: (params: any) => {
                const currentVal = params.data.khu;
                const rowIndex = params.node.rowIndex;

                if (rowIndex > 0) {
                  const prevNode = params.api.getDisplayedRowAtIndex(rowIndex - 1);
                  if (prevNode && prevNode.data && prevNode.data.khu === currentVal) {
                    return 1;
                  }
                }

                let count = 1;
                while (true) {
                  const nextNode = params.api.getDisplayedRowAtIndex(rowIndex + count);
                  if (!nextNode || !nextNode.data || nextNode.data.khu !== currentVal) {
                    break;
                  }
                  count++;
                }
                return count;
              },
              cellRenderer: (params: any) => {
                const currentVal = params.value;
                const rowIndex = params.node.rowIndex;

                if (rowIndex > 0) {
                  const prevNode = params.api.getDisplayedRowAtIndex(rowIndex - 1);
                  if (prevNode && prevNode.data && prevNode.data.khu === currentVal) {
                    return '';
                  }
                }
                return currentVal;
              },
              cellStyle: ((params: any) => {
                const currentVal = params.value;
                const rowIndex = params.node.rowIndex;

                if (rowIndex > 0) {
                  const prevNode = params.api.getDisplayedRowAtIndex(rowIndex - 1);
                  if (prevNode && prevNode.data && prevNode.data.khu === currentVal) {
                    return {
                      backgroundColor: 'transparent',
                      color: 'transparent',
                      borderTop: 'none'
                    };
                  }
                }
                return {
                  backgroundColor: '#fff',
                  fontWeight: 'bold'
                };
              }) as any,
            }
          ]
        },
        {
          headerName: 'Xưởng',
          headerClass: 'ag-center-aligned merged-group-header',
          pinned: 'left',
          marryChildren: true,
          children: [
            {
              headerName: '',
              field: 'x_MA_',
              width: 100,
              filter: true,
              pinned: 'left',
              cellClass: 'ag-center-aligned',
              headerClass: 'ag-center-aligned merged-child-header',
              rowSpan: (params: any) => {
                const currentVal = params.data.x_MA_;
                const rowIndex = params.node.rowIndex;

                if (rowIndex > 0) {
                  const prevNode = params.api.getDisplayedRowAtIndex(rowIndex - 1);
                  if (prevNode && prevNode.data && prevNode.data.x_MA_ === currentVal) {
                    return 1;
                  }
                }

                let count = 1;
                while (true) {
                  const nextNode = params.api.getDisplayedRowAtIndex(rowIndex + count);
                  if (!nextNode || !nextNode.data || nextNode.data.x_MA_ !== currentVal) {
                    break;
                  }
                  count++;
                }
                return count;
              },
              cellRenderer: (params: any) => {
                const currentVal = params.value;
                const rowIndex = params.node.rowIndex;

                if (rowIndex > 0) {
                  const prevNode = params.api.getDisplayedRowAtIndex(rowIndex - 1);
                  if (prevNode && prevNode.data && prevNode.data.x_MA_ === currentVal) {
                    return '';
                  }
                }
                return currentVal;
              },
              cellStyle: ((params: any) => {
                const currentVal = params.value;
                const rowIndex = params.node.rowIndex;

                if (rowIndex > 0) {
                  const prevNode = params.api.getDisplayedRowAtIndex(rowIndex - 1);
                  if (prevNode && prevNode.data && prevNode.data.x_MA_ === currentVal) {
                    return {
                      backgroundColor: 'transparent',
                      color: 'transparent',
                      borderTop: 'none'
                    };
                  }
                }
                return {
                  backgroundColor: '#fff'
                };
              }) as any,
            }
          ]
        },
        {
          headerName: 'Đơn Vị',
          headerClass: 'ag-center-aligned merged-group-header',
          marryChildren: true,
          children: [
            {
              headerName: '',
              field: 'department_Name',
              width: 200,
              filter: true,
              cellClass: 'ag-left-aligned',
              headerClass: 'ag-center-aligned merged-child-header'
            }
          ]
        },
        {
          headerName: '直接人工\r\nCông nhân trực tiếp',
          headerClass: 'ag-center-aligned',
          marryChildren: true,
          children: [
            {
              field: 'cntructiep',
              headerName: '人數 Số lượng',
              width: 140,
              filter: true,
              cellClass: 'ag-right-aligned',
              headerClass: 'ag-center-aligned',
              valueFormatter: (params: any) => params.value ?? '0'
            },
            {
              field: 'ptcntructiep',
              headerName: '%',
              width: 80,
              filter: true,
              cellClass: 'ag-right-aligned',
              headerClass: 'ag-center-aligned',
              valueFormatter: (params: any) => params.value ?? '0%'
            }
          ]
        },
        {
          headerName: '直接人工\r\nCông nhân gián tiếp',
          headerClass: 'ag-center-aligned',
          marryChildren: true,
          children: [
            {
              field: 'cngiantiep',
              headerName: '人數 Số lượng',
              width: 140,
              filter: true,
              cellClass: 'ag-right-aligned',
              headerClass: 'ag-center-aligned',
              valueFormatter: (params: any) => params.value ?? '0'
            },
            {
              field: 'ptcngiantiep',
              headerName: '%',
              width: 80,
              filter: true,
              cellClass: 'ag-right-aligned',
              headerClass: 'ag-center-aligned',
              valueFormatter: (params: any) => params.value ?? '0%'
            }
          ]
        },
        {
          headerName: 'Tổng số CN',
          headerClass: 'ag-center-aligned merged-group-header',
          marryChildren: true,
          children: [
            {
              headerName: '',
              field: 'tongcn',
              width: 120,
              filter: true,
              cellClass: 'ag-right-aligned',
              headerClass: 'ag-center-aligned merged-child-header',
              valueFormatter: (params: any) => params.value ?? '0'
            }
          ]
        }
      ];

      console.log('Type 1 columns:', cols);
      return cols as ColDef[];
      return cols as ColDef[];
    } else if (selectedType === '2' || selectedType === '3') {
      const cols: any[] = [
        {
          headerName: 'STT',
          width: 50,
          valueGetter: (params: any) => params.node.rowIndex + 1,
          pinned: 'left',
          cellClass: 'ag-center-aligned',
          headerClass: 'ag-center-aligned'
        },
        { field: 'person_Serial_Key', headerName: 'Mã số', width: 100, filter: true, pinned: 'left' },
        { field: 'person_Name', headerName: 'Họ tên', width: 200, filter: true, pinned: 'left' },
        {
          field: 'date_Come_In',
          headerName: 'Ngày vào',
          width: 120,
          filter: true,
          pinned: 'left',
          valueFormatter: (params: any) => params.value ? new Date(params.value).toLocaleDateString('vi-VN') : ''
        },
        { field: 'gender', headerName: 'Giới tính', width: 110, filter: true },
        { field: 'education_Name', headerName: 'Học vấn', width: 100, filter: true },
        { field: 'position_ID', headerName: 'Chức vụ', width: 100, filter: true },
        { field: 'department_ID', headerName: 'Bộ phận', width: 150, filter: true },
        { field: 'factory', headerName: 'Xưởng', width: 100, filter: true },
        {
          field: 'signing_Date',
          headerName: 'Ngày ký',
          width: 120,
          filter: true,
          valueFormatter: (params: any) => params.value ? new Date(params.value).toLocaleDateString('vi-VN') : ''
        },
        {
          field: 'expiration_Date',
          headerName: 'Ngày hết hạn',
          width: 120,
          filter: true,
          valueFormatter: (params: any) => (params.value && !params.value.startsWith('0001')) ? new Date(params.value).toLocaleDateString('vi-VN') : ''
        },
        { field: 'namThamNien', headerName: 'Thâm niên (năm)', width: 140, filter: true },
        { field: 'thangThamNien', headerName: 'Thâm niên (tháng)', width: 140, filter: true },
        { field: 'job_Serial_Key', headerName: 'Mã CV', width: 100, filter: true },
        { field: 'job_Name', headerName: 'Tên công việc', width: 250, filter: true },
        { field: 'loai_TTCV', headerName: 'Loại', width: 100, filter: true },
        { field: 'job_Toxic', headerName: 'Độc hại', width: 100, filter: true },
      ];
      return cols as ColDef[];
    } else {
      // ... existing else block logic if any, currently seems unused or fallback
      return [] as ColDef[];
    }
  }, [selectedType])

  const visibleColumns = useMemo(() => {
    const result = columns.map(col => ({
      ...col,
      hide: col.field ? !columnVisibility.visibleColumns.has(col.field) : false
    }))
    result.forEach((col: any, idx) => {
      if (!col.headerName && col.field) {
        console.warn(`Column ${idx} (field: ${col.field}) missing headerName`);
      }
      if (col.children) {
        console.log(`Column ${idx} (${col.headerName}):`, col.children);
      }
    });
    return result
  }, [columns, columnVisibility.visibleColumns])

  const reportTypeOptions = useMemo(() => {
    return reportTypesData?.data?.map(item => ({
      value: String(item.key),
      label: item.value
    })) || []
  }, [reportTypesData])

  console.log('DirectIndirectStatisticsPage render', { selectedType, isWork, selectedDate });

  return (
    <div className="h-full p-2 bg-white flex flex-col relative">
      <style>{`
                .header-red-bg { background-color: #ef4444 !important; }
                .header-red-bg .ag-header-cell-text { color: white !important; font-weight: bold !important; }

                /* Force Header Height for Grouped Report */
                ${selectedType === '1' ? `
                /* Unlock row overflow to allow merged headers to span */
                #direct-indirect-report-container .ag-header-row {
                    overflow: visible !important;
                }

                /* Merged Group Header: Spans 72px, covers child row */
                #direct-indirect-report-container .merged-group-header {
                    height: 72px !important;
                    position: absolute;
                    top: 0;
                    margin-top: 0;
                    display: flex !important;
                    align-items: center !important;
                    justify-content: center !important;
                    background-color: #fff !important; 
                    border-bottom: none !important;
                    border-right: 1px solid #e5e7eb !important;
                    z-index: 10 !important;
                }
                
                /* Specific coloring for bold blue headers */
                #direct-indirect-report-container .merged-group-header.text-blue-700 {
                     /* No longer forcing blue color */
                     /* color: rgb(29 78 216) !important; */
                }

                /* Hide Child Header elements underneath */
                #direct-indirect-report-container .merged-child-header {
                    opacity: 0 !important;
                    pointer-events: none !important;
                    border: none !important;
                }

                /* Synchronize font size and weight for ALL headers (merged and normal groups) */
                #direct-indirect-report-container .ag-header-cell-text,
                #direct-indirect-report-container .ag-header-group-cell-label {
                    font-size: 11px !important;
                    font-weight: bold !important;
                    color: #374151 !important; /* text-gray-700 */
                }

                /* Ensure group header container centers its content */
                #direct-indirect-report-container .ag-header-group-cell-label {
                    display: flex !important;
                    justify-content: center !important;
                    align-items: center !important;
                    height: 100% !important;
                    width: 100% !important;
                }

                /* Ensure group header TEXT wraps and aligns center */
                #direct-indirect-report-container .ag-header-group-text {
                    white-space: pre-wrap !important;
                    text-align: center !important;
                    line-height: 1.2 !important;
                    width: 100% !important;
                }

                /* Ensure normal header cells align center */
                #direct-indirect-report-container .ag-header-cell-text {
                    display: flex !important;
                    justify-content: center !important;
                    align-items: center !important;
                    white-space: pre-wrap !important;
                    text-align: center !important;
                    line-height: 1.2 !important;
                }

                #direct-indirect-report-container .ag-header, 
                #direct-indirect-report-container .ag-header-viewport, 
                #direct-indirect-report-container .ag-pinned-left-header, 
                #direct-indirect-report-container .ag-pinned-right-header {
                    height: 72px !important;
                    min-height: 72px !important;
                }
                ` : ''}
                `}
      </style>

      <div className="flex justify-between items-center mb-1 pb-1 gap-2 flex-none">
        <div className="flex gap-1.5 items-center relative flex-wrap">
          <ColumnSelector
            columns={columns}
            visibleColumns={columnVisibility.visibleColumns}
            onToggleColumn={columnVisibility.toggleColumn}
            showSidebar={columnVisibility.showColumnSidebar}
            sidebarRef={columnVisibility.sidebarRef}
            buttonRef={columnVisibility.buttonRef}
            onToggleSidebar={columnVisibility.setShowColumnSidebar}
            disabled={data.length === 0}
          />

          <div className="flex gap-1.5 items-center">
            <div className="w-[400px]">
              <Combobox
                options={reportTypeOptions}
                value={selectedType}
                onValueChange={(val) => setSelectedType(val)}
                placeholder="Chọn loại báo cáo..."
                className="w-full h-8 text-xs"
                width="w-[400px]"
              />
            </div>

            <div className="w-36">
              <DatePicker
                value={selectedDate}
                onValueChange={setSelectedDate}
                placeholder="Chọn ngày..."
                className="h-8 text-xs"
              />
            </div>

            <div className="flex items-center space-x-2 px-2">
              <Checkbox
                id="isWork"
                checked={isWork}
                onCheckedChange={(checked) => setIsWork(checked as boolean)}
              />
              <Label htmlFor="isWork" className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70">
                Đang làm việc
              </Label>
            </div>

            <Button
              onClick={handleSearch}
              size="sm"
              className="!px-3 !py-1 !h-8 !text-xs !bg-blue-600 hover:!bg-blue-700 !text-white"
              disabled={searchMutation.isPending}
            >
              <Search className="h-3.5 w-3.5 mr-1" />
              {searchMutation.isPending ? 'Đang tìm...' : 'Tìm kiếm'}
            </Button>
          </div>
        </div>

        <div className="flex gap-1.5">
          <Button
            onClick={() => setShowGetDialog(true)}
            size="sm"
            className="!px-2 !py-1 !h-8 !text-xs !bg-orange-500 hover:!bg-orange-600 !text-white"
          >
            <Plus className="h-3.5 w-3.5 mr-1" />
            Lấy dữ liệu
          </Button>

          {canExport && (
            <Button
              onClick={handleExportExcel}
              size="sm"
              className="!px-2 !py-1 !h-8 !text-xs !bg-green-600 hover:!bg-green-700 !text-white"
              disabled={data.length === 0 || isExporting}
            >
              <Download className="h-3.5 w-3.5 mr-1" />
              {isExporting ? 'Đang xuất...' : 'Xuất Excel'}
            </Button>
          )}
        </div>
      </div>

      {/* Loading overlay khi export hoặc search */}
      {(isExporting || searchMutation.isPending) && (
        <div className="absolute inset-0 flex items-center justify-center z-50 pointer-events-none">
          <div className="bg-white rounded-lg px-6 py-4 flex flex-col items-center gap-3 shadow-2xl border border-gray-200 pointer-events-auto">
            <Loader2 className="w-10 h-10 animate-spin text-blue-600" />
            <span className="text-sm font-medium text-gray-700">
              {isExporting ? 'Đang xuất Excel...' : 'Đang tìm kiếm...'}
            </span>
          </div>
        </div>
      )}


      <div id="direct-indirect-report-container" className="flex-1 min-h-0 border rounded-lg overflow-hidden bg-white relative flex flex-col">
        <MemoizedStandardDataTable
          rowData={data}
          columnDefs={visibleColumns}
          headerHeight={36}
          paginationPageSize={500}
          onGridReady={handleGridReady}
          suppressRowTransform={true}
          suppressRowVirtualisation={true}
          suppressColumnVirtualisation={true}
          getRowStyle={(params: any) => {
            if (data.length > 0 && params.node.rowIndex === data.length - 1) {
              return { fontWeight: 'bold', backgroundColor: '#fca5a5', color: '#7f1d1d' };
            }
            if (params.data.loai === 'TONGXUONG') {
              return { fontWeight: 'bold', backgroundColor: '#e2e8f0' };
            }
            return undefined;
          }}
        />
      </div>

      {
        showGetDialog && (
          <GetStatisticsDialog
            open={showGetDialog}
            onOpenChange={setShowGetDialog}
            onSuccess={() => handleSearch()}
          />
        )
      }
    </div >
  )
}
