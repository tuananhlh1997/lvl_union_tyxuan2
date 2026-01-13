import { Document, Page, Text, View, StyleSheet, Font } from '@react-pdf/renderer'

Font.register({
  family: 'Times',
  fonts: [
    { src: '/src/assets/fonts/times.ttf', fontWeight: 'normal' },
    { src: '/src/assets/fonts/timesbd.ttf', fontWeight: 'bold' },
    { src: '/src/assets/fonts/timesi.ttf', fontStyle: 'italic' },
    { src: '/src/assets/fonts/timesbi.ttf', fontWeight: 'bold', fontStyle: 'italic' },
  ],
})

Font.register({
  family: 'Kaiu',
  src: '/src/assets/fonts/kaiu.ttf',
})

const styles = StyleSheet.create({
  page: {
    fontFamily: 'Times',
    fontSize: 11,
    padding: 15,
  },
  headerInfo: {
    marginBottom: 5,
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  headerLeft: {
    fontSize: 9,
    lineHeight: 1.4,
  },
  companyName: {
    fontWeight: 'bold',
    fontSize: 10,
  },
  title: {
    textAlign: 'center',
    fontSize: 11,
    fontWeight: 'bold',
    marginBottom: 8,
    lineHeight: 1.3,
    color: '#0000FF',
  },
  subtitle: {
    fontSize: 10,
    marginBottom: 8,
    fontWeight: 'bold',
  },
  table: {
    width: '100%',
    border: '1px solid #000',
  },
  tableRow: {
    flexDirection: 'row',
    borderBottom: '1px solid #000',
    minHeight: 18,
  },
  tableRowLast: {
    flexDirection: 'row',
    minHeight: 18,
  },
  tableHeaderRow: {
    backgroundColor: '#f2f2f2',
    flexDirection: 'row',
    borderBottom: '1px solid #000',
  },
  tableCell: {
    borderRightWidth: 1,
    borderRightColor: '#000',
    borderRightStyle: 'solid',
    padding: 2,
    fontSize: 7,
    textAlign: 'center',
    justifyContent: 'center',
  },
  tableCellSTT: { width: '4%' },
  tableCellName: { width: '18%', textAlign: 'left', paddingLeft: 3 },
  tableCellMSNV: { width: '8%' },
  tableCellDate: { width: '10%' },
  tableCellKThai: { width: '12%' },
  tableCellRating: { width: '15%' },
  tableCellNoBorder: { borderRightWidth: 0 },
  signatureTable: {
    marginTop: 15,
    border: '1px solid #000',
  },
  signatureRow: {
    flexDirection: 'row',
    borderBottom: '1px solid #000',
  },
  signatureRowLast: {
    flexDirection: 'row',
  },
  signatureCell: {
    flex: 1,
    borderRightWidth: 1,
    borderRightColor: '#000',
    borderRightStyle: 'solid',
    padding: 5,
    fontSize: 8,
    textAlign: 'center',
    minHeight: 50,
    justifyContent: 'center',
  },
  signatureCellNoBorder: {
    borderRightWidth: 0,
  },
  chineseText: {
    fontFamily: 'Kaiu',
  },
})

interface TC2ReportData {
  person_Serial_Key: string
  person_ID: string
  person_Name: string
  date_Come_In: string
  department_ID: string
  kT_Vacation: string
}

interface StandardEvaluationTC2ReportProps {
  data: TC2ReportData[]
  year: number
}

const TableHeader = () => (
  <View style={styles.tableHeaderRow}>
    <View style={[styles.tableCell, styles.tableCellSTT]}>
      <Text style={{ fontWeight: 'bold' }}>STT</Text>
      <Text style={[styles.chineseText, { fontWeight: 'bold' }]}>序號</Text>
    </View>
    <View style={[styles.tableCell, styles.tableCellName]}>
      <Text style={{ fontWeight: 'bold' }}>Họ và tên</Text>
      <Text style={[styles.chineseText, { fontWeight: 'bold' }]}>姓名</Text>
    </View>
    <View style={[styles.tableCell, styles.tableCellMSNV]}>
      <Text style={{ fontWeight: 'bold' }}>Số thẻ</Text>
      <Text style={[styles.chineseText, { fontWeight: 'bold' }]}>工號</Text>
    </View>
    <View style={[styles.tableCell, styles.tableCellDate]}>
      <Text style={{ fontWeight: 'bold' }}>Ngày vào</Text>
      <Text style={[styles.chineseText, { fontWeight: 'bold' }]}>進廠日期</Text>
    </View>
    <View style={[styles.tableCell, styles.tableCellKThai]}>
      <Text style={{ fontWeight: 'bold' }}>Số ngày KThai</Text>
      <Text style={[styles.chineseText, { fontWeight: 'bold' }]}>產檢天數</Text>
    </View>
    <View style={[styles.tableCell, styles.tableCellRating, styles.tableCellNoBorder]}>
      <Text style={{ fontWeight: 'bold' }}>Ghi chú</Text>
      <Text style={[styles.chineseText, { fontWeight: 'bold' }]}>備註</Text>
    </View>
  </View>
)

const PageHeader = ({ year, department }: { year: number; department: string }) => (
  <>
    <View style={styles.headerInfo}>
      <View style={styles.headerLeft}>
        <Text style={styles.companyName}>CÔNG TY TNHH TỶ XUÂN</Text>
        <Text style={[styles.companyName, styles.chineseText]}>億春責任有限公司</Text>
        <Text>Đơn vị: Phòng nhân sự</Text>
        <Text style={styles.chineseText}>單位：人事</Text>
      </View>
    </View>

    <View style={styles.title}>
      <Text>DANH SÁCH CB-CNV HỌ SẢN KHÔNG NGHỈ TRONG NĂM {year}- KHU B</Text>
      <Text>(TRỪ LOẠI NGHỈ TS, KThai)</Text>
      <Text style={[styles.chineseText, { fontSize: 9 }]}>B廠區-{year}年度許部-員工除了產假以外無請假名單</Text>
      <Text style={[styles.chineseText, { fontSize: 8 }]}>(除產假，產檢假除外)</Text>
    </View>

    <View style={styles.subtitle}>
      <Text>ĐƠN VỊ <Text style={styles.chineseText}>單位</Text>: {department}</Text>
    </View>
  </>
)

export const StandardEvaluationTC2Report = ({ data, year }: StandardEvaluationTC2ReportProps) => {
  const rowsPerPage = 25

  // Group data by department_ID
  const groupedData: { department: string; items: TC2ReportData[] }[] = []
  const groups = new Map<string, TC2ReportData[]>()
  
  data.forEach(item => {
    const dept = item.department_ID || 'Unknown'
    if (!groups.has(dept)) {
      groups.set(dept, [])
    }
    groups.get(dept)!.push(item)
  })
  
  // Sort by department_ID
  const sortedGroups = Array.from(groups.entries()).sort((a, b) => a[0].localeCompare(b[0]))
  
  sortedGroups.forEach(([dept, items]) => {
    groupedData.push({ department: dept, items })
  })

  // Calculate total pages
  let totalPages = 0
  groupedData.forEach(group => {
    totalPages += Math.ceil(group.items.length / rowsPerPage)
  })

  let currentPageNumber = 0

  return (
    <Document>
      {groupedData.map((group, groupIndex) => {
        const pages: TC2ReportData[][] = []
        for (let i = 0; i < group.items.length; i += rowsPerPage) {
          pages.push(group.items.slice(i, i + rowsPerPage))
        }

        return pages.map((pageData, pageIndex) => {
          currentPageNumber++
          const isLastPageOfGroup = pageIndex === pages.length - 1
          const startIndex = groupedData.slice(0, groupIndex).reduce((sum, g) => sum + g.items.length, 0)

          return (
            <Page key={`${groupIndex}-${pageIndex}`} size="A4" orientation="portrait" style={styles.page}>
              <PageHeader year={year} department={group.department} />

              <View style={styles.table}>
                <TableHeader />

                {pageData.map((item, index) => {
                  const currentIndex = startIndex + pageIndex * rowsPerPage + index + 1
                  const isLastRow = index === pageData.length - 1 && isLastPageOfGroup
                  const dateFormatted = item.date_Come_In ? (() => {
                    const d = new Date(item.date_Come_In)
                    return `${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}/${d.getFullYear()}`
                  })() : '-'
                  
                  // Format KT_Vacation: if < 1 then empty, else format with 1 decimal
                  const ktVacation = item.kT_Vacation ? parseFloat(item.kT_Vacation) : 0
                  const ktVacationDisplay = ktVacation < 1 ? '' : ktVacation.toFixed(1)
                  
                  return (
                    <View key={item.person_Serial_Key} style={isLastRow ? styles.tableRowLast : styles.tableRow} wrap={false}>
                      <View style={[styles.tableCell, styles.tableCellSTT]}><Text>{currentIndex}</Text></View>
                      <View style={[styles.tableCell, styles.tableCellName]}><Text>{item.person_Name}</Text></View>
                      <View style={[styles.tableCell, styles.tableCellMSNV]}><Text>{item.person_ID}</Text></View>
                      <View style={[styles.tableCell, styles.tableCellDate]}><Text>{dateFormatted}</Text></View>
                      <View style={[styles.tableCell, styles.tableCellKThai]}><Text>{ktVacationDisplay}</Text></View>
                      <View style={[styles.tableCell, styles.tableCellRating, styles.tableCellNoBorder]}><Text></Text></View>
                    </View>
                  )
                })}
              </View>

              {isLastPageOfGroup && (
                <View style={styles.signatureTable}>
                  <View style={styles.signatureRow}>
                    <View style={styles.signatureCell}>
                      <Text style={{ fontWeight: 'bold' }}>Ban Giám đốc</Text>
                      <Text style={{ fontWeight: 'bold' }}>Công ty</Text>
                      <Text style={[styles.chineseText, { fontWeight: 'bold' }]}>公司主管</Text>
                    </View>
                    <View style={styles.signatureCell}>
                      <Text style={{ fontWeight: 'bold' }}>Chủ quản cao nhất</Text>
                      <Text style={{ fontWeight: 'bold' }}>xưởng vụ</Text>
                      <Text style={[styles.chineseText, { fontWeight: 'bold' }]}>廠務最高主管</Text>
                    </View>
                    <View style={styles.signatureCell}>
                      <Text style={{ fontWeight: 'bold' }}>Nhân Sự</Text>
                      <Text style={[styles.chineseText, { fontWeight: 'bold' }]}>人事</Text>
                    </View>
                    <View style={styles.signatureCell}>
                      <Text style={{ fontWeight: 'bold' }}>Chủ quản bộ</Text>
                      <Text style={{ fontWeight: 'bold' }}>phận</Text>
                      <Text style={[styles.chineseText, { fontWeight: 'bold' }]}>部門主管</Text>
                    </View>
                    <View style={styles.signatureCell}>
                      <Text style={{ fontWeight: 'bold' }}>Chủ quản/Cán bộ</Text>
                      <Text style={{ fontWeight: 'bold' }}>đơn vị</Text>
                      <Text style={[styles.chineseText, { fontWeight: 'bold' }]}>主管/單位幹部</Text>
                    </View>
                    <View style={[styles.signatureCell, styles.signatureCellNoBorder]}>
                      <Text style={{ fontWeight: 'bold' }}>Lập biểu</Text>
                      <Text style={[styles.chineseText, { fontWeight: 'bold' }]}>製表</Text>
                    </View>
                  </View>
                  <View style={styles.signatureRowLast}>
                    <View style={styles.signatureCell}><Text></Text></View>
                    <View style={styles.signatureCell}><Text></Text></View>
                    <View style={styles.signatureCell}><Text></Text></View>
                    <View style={styles.signatureCell}><Text></Text></View>
                    <View style={styles.signatureCell}><Text></Text></View>
                    <View style={[styles.signatureCell, styles.signatureCellNoBorder]}><Text></Text></View>
                  </View>
                </View>
              )}

              <View style={{ position: 'absolute', bottom: 10, left: 0, right: 0, fontSize: 8, textAlign: 'center' }}>
                <Text>Page {currentPageNumber} of {totalPages}</Text>
              </View>

              <View style={{ position: 'absolute', bottom: 10, right: 15, fontSize: 8, textAlign: 'right' }}>
                <Text>B-NS-017B</Text>
                <Text>Tính pháp theo ngày</Text>
              </View>
            </Page>
          )
        })
      })}
    </Document>
  )
}
