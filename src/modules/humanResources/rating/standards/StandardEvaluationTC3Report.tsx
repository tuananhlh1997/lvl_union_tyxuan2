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
    alignItems: 'flex-start',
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
    color: '#000000',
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
  tableCellName: { width: '20%', textAlign: 'left', paddingLeft: 3 },
  tableCellMSNV: { width: '8%' },
  tableCellDate: { width: '10%' },
  tableCellVacation: { width: '8%' },
  tableCellRating: { width: '15%' },
  tableCellNoBorder: { borderRightWidth: 0 },
  signatureTable: {
    marginTop: 15,
    border: '1px solid #000',
  },
  signatureRow: {
    flexDirection: 'row',
    borderBottom: '1px solid #000',
    minHeight: 30,
  },
  signatureRowLast: {
    flexDirection: 'row',
    minHeight: 60,
  },
  signatureCell: {
    width: '16.666%',
    borderRightWidth: 1,
    borderRightColor: '#000',
    borderRightStyle: 'solid',
    padding: 4,
    fontSize: 8,
    textAlign: 'center',
    justifyContent: 'center',
  },
  signatureCellNoBorder: {
    borderRightWidth: 0,
  },
  chineseText: {
    fontFamily: 'Kaiu',
  },
})

interface TC3ReportData {
  person_Serial_Key: string
  person_ID: string
  person_Name: string
  date_Come_In: string
  department_ID: string
  sum_Rating_A: string
  sum_Rating_B: string
  sum_Rating_C: string
  sum_Rating_D: string
  sum_Rating_HS: string
  sum_Rating_OX: string
  loaiphep: string
  songay: string
}

interface StandardEvaluationTC3ReportProps {
  data: TC3ReportData[]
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
    <View style={[styles.tableCell, styles.tableCellVacation]}>
      <Text style={{ fontWeight: 'bold' }}>Loại phép</Text>
      <Text style={[styles.chineseText, { fontWeight: 'bold' }]}>假別方式</Text>
    </View>
    <View style={[styles.tableCell, styles.tableCellVacation]}>
      <Text style={{ fontWeight: 'bold' }}>Số ngày</Text>
      <Text style={[styles.chineseText, { fontWeight: 'bold' }]}>天數</Text>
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
      <Text style={{ fontWeight: 'bold', color: '#0000FF', fontSize: 12 }}>DANH SÁCH</Text>
      <Text style={{ fontWeight: 'bold', color: '#0000FF', fontSize: 12 }}>CB-CNV TRONG NĂM (12 THÁNG) KHÔNG NGHỈ QUÁ 01 NGÀY - KHU B</Text>
      <Text style={{ fontWeight: 'bold', color: '#0000FF', fontSize: 12 }}>(ngoại trừ nghỉ P, Pt, P1, PD, R, R1, KThai, QS, KHHGD, No1, TS1)</Text>
      <Text style={[styles.chineseText, { fontSize: 10, fontWeight: 'bold', color: '#0000FF' }]}>B廠區-幹部-員工工作一年內（12個月）請假天數不招過01天名單</Text>
      <Text style={[styles.chineseText, { fontSize: 9, fontWeight: 'bold', color: '#0000FF' }]}>（年假(P)）</Text>
      <Text style={[styles.chineseText, { fontSize: 9, fontWeight: 'bold', color: '#0000FF' }]}>由天災、火災停工有協助假（Pt），停工有協助假（P1），夜班停工有薪休假（PD），節日、過年假(R)，喪假、婚假（R1），產檢 (KThai),軍事假 (QS)）</Text>
    </View>

    <View style={styles.subtitle}>
      <Text>ĐƠN VỊ <Text style={styles.chineseText}>單位</Text>: {department}</Text>
    </View>
  </>
)

export const StandardEvaluationTC3Report = ({ data, year }: StandardEvaluationTC3ReportProps) => {
  const rowsPerPage = 25

  // Group data by department_ID
  const groupedData: { department: string; items: TC3ReportData[] }[] = []
  const groups = new Map<string, TC3ReportData[]>()
  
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

  // Calculate total pages across all groups
  let totalPages = 0
  groupedData.forEach(group => {
    totalPages += Math.ceil(group.items.length / rowsPerPage)
  })

  let currentPageNumber = 0

  return (
    <Document>
      {groupedData.map((group, groupIndex) => {
        // Split each group into pages
        const pages: TC3ReportData[][] = []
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
                  
                  return (
                    <View key={item.person_Serial_Key} style={isLastRow ? styles.tableRowLast : styles.tableRow} wrap={false}>
                      <View style={[styles.tableCell, styles.tableCellSTT]}><Text>{currentIndex}</Text></View>
                      <View style={[styles.tableCell, styles.tableCellName]}><Text>{item.person_Name}</Text></View>
                      <View style={[styles.tableCell, styles.tableCellMSNV]}><Text>{item.person_ID}</Text></View>
                      <View style={[styles.tableCell, styles.tableCellDate]}><Text>{dateFormatted}</Text></View>
                      <View style={[styles.tableCell, styles.tableCellVacation]}><Text>{item.loaiphep || '-'}</Text></View>
                      <View style={[styles.tableCell, styles.tableCellVacation]}><Text>{item.songay || '-'}</Text></View>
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
                <Text>B-NS-018B</Text>
                <Text>Tính pháp theo ngày</Text>
              </View>
            </Page>
          )
        })
      })}
    </Document>
  )
}