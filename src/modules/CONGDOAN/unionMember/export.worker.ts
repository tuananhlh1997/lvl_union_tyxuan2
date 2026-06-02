// export.worker.ts
import { Workbook, type Row } from 'exceljs'

self.onmessage = async (event) => {
  try {
    const { data, columns } = event.data
    
    const workbook = new Workbook()
    const worksheet = workbook.addWorksheet('Danh Sách Đoàn Viên')
    
    // Tạo header với text 2 dòng trong 1 cell
    const headerRow: any[] = []
    
    columns.forEach((col: any) => {
      // Ghép 2 dòng với line break
      const headerText = col.headerNameSecondary 
        ? `${col.headerName}\n${col.headerNameSecondary}`
        : col.headerName
      headerRow.push(headerText)
    })
    
    // Thêm 1 dòng header
    const row1 = worksheet.addRow(headerRow)
    
    // Style cho header - tăng height và wrap text
    row1.height = 30 // Tăng chiều cao để hiển thị 2 dòng
    row1.eachCell((cell) => {
      cell.font = { bold: true, size: 11 }
      cell.alignment = { 
        vertical: 'middle', 
        horizontal: 'center', 
        wrapText: true // Quan trọng: cho phép xuống dòng
      }
      cell.fill = {
        type: 'pattern',
        pattern: 'solid',
        fgColor: { argb: 'FFE0E0E0' }
      }
      cell.border = {
        top: { style: 'thin' },
        left: { style: 'thin' },
        bottom: { style: 'thin' },
        right: { style: 'thin' }
      }
    })
    
    // Thêm dữ liệu
    data.forEach((item: any) => {
      const rowData: any[] = []
      columns.forEach((col: any) => {
        let value = item[col.field]
        
        // Format date fields
        if (col.field?.includes('date') || col.field?.includes('Date') || 
            col.field?.includes('Day') || col.field?.includes('birthday') ||
            col.field === 'dateJoinUnion' || col.field === 'retiredDate' || 
            col.field === 'dateJoinParty') {
          if (value) {
            const date = new Date(value)
            if (!isNaN(date.getTime())) {
              const day = String(date.getDate()).padStart(2, '0')
              const month = String(date.getMonth() + 1).padStart(2, '0')
              const year = date.getFullYear()
              value = `${day}/${month}/${year}`
            }
          } else {
            value = '-'
          }
        }
        
        // Format boolean fields (checkbox)
        if (col.field === 'genderMale' || col.field === 'genderFemale' || col.field === 'isRetired') {
          value = value ? '✕' : ''
        }
        
        // Handle null/undefined
        if (value === null || value === undefined) {
          value = '-'
        }
        
        rowData.push(value)
      })
      
      const dataRow = worksheet.addRow(rowData)
      dataRow.eachCell((cell) => {
        cell.alignment = { vertical: 'middle', wrapText: false }
        cell.border = {
          top: { style: 'thin' },
          left: { style: 'thin' },
          bottom: { style: 'thin' },
          right: { style: 'thin' }
        }
      })
    })
    
    // Set column widths
    worksheet.columns = columns.map((col: any) => ({
      width: (col.width || 100) / 7 // Convert pixel to Excel width units
    }))
    
    // Freeze header row (chỉ 1 dòng)
    worksheet.views = [
      { state: 'frozen', xSplit: 0, ySplit: 1 }
    ]
    
    const buffer = await workbook.xlsx.writeBuffer()
    self.postMessage({ success: true, buffer })
  } catch (error: any) {
    console.error('Worker error:', error)
    self.postMessage({ success: false, error: error.message })
  }
}