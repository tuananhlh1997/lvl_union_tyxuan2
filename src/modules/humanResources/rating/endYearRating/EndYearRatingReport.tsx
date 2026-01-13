import { Document, Page, Text, View, StyleSheet, Font } from '@react-pdf/renderer'

Font.register({
  family: 'Times',
  fonts: [
    { src: '/src/assets/fonts/times.ttf', fontWeight: 'normal' },
    { src: '/src/assets/fonts/timesbd.ttf', fontWeight: 'bold' },
  ],
})

Font.register({
  family: 'Kaiu',
  src: '/src/assets/fonts/kaiu.ttf',
})

const styles = StyleSheet.create({
  page: {
    fontFamily: 'Times',
    fontSize: 7,
    padding: 20,
  },
  headerInfo: {
    marginBottom: 1,
    fontSize: 8,
  },
  companyName: {
    fontWeight: 'bold',
    fontSize: 10,
  },
  title: {
    textAlign: 'center',
    fontSize: 14,
    fontWeight: 'bold',
    marginBottom: 1,
    color: '#0000FF',
  },
  subtitle: {
    textAlign: 'center',
    fontSize: 9,
    fontWeight: 'bold',
    marginBottom: 1,
  },
  donviLabel: {
    fontSize: 9,
    fontWeight: 'bold',
    marginBottom: 1,
  },
  table: {
    width: '100%',
    border: '0.5px solid #000',
  },
  tableRow: {
    flexDirection: 'row',
    borderBottom: '0.5px solid #000',
    minHeight: 15,
  },
  tableRowLast: {
    flexDirection: 'row',
    minHeight: 15,
  },
  tableHeaderRow: {
    backgroundColor: '#f0f0f0',
    flexDirection: 'row',
    borderBottom: '0.5px solid #000',
    fontWeight: 'bold',
  },
  tableCell: {
    borderRightWidth: 0.5,
    borderRightColor: '#000',
    borderRightStyle: 'solid',
    padding: 2,
    fontSize: 7,
    textAlign: 'center',
    justifyContent: 'center',
  },
  tableCellLeft: {
    textAlign: 'left',
    paddingLeft: 3,
  },
  tableCellNoBottomBorder: {
    borderBottomWidth: 0,
  },
  tableCellNoBorder: {
    borderRightWidth: 0,
  },
  redText: {
    color: 'red',
  },
  chineseText: {
    fontFamily: 'Kaiu',
  },
  signatureTable: {
    marginTop: 10,
    border: '0.5px solid #000',
  },
  signatureRow: {
    flexDirection: 'row',
    borderBottom: '0.5px solid #000',
  },
  signatureRowLast: {
    flexDirection: 'row',
  },
  signatureCell: {
    flex: 1,
    borderRightWidth: 0.5,
    borderRightColor: '#000',
    borderRightStyle: 'solid',
    padding: 3,
    fontSize: 7,
    textAlign: 'center',
    minHeight: 40,
    justifyContent: 'center',
  },
  footer: {
    position: 'absolute',
    bottom: 10,
    left: 20,
    right: 20,
    fontSize: 8,
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
})

interface ReportData {
  sothe: string
  hoten: string
  donvi: string
  ngayvao: string
  chucvu: string
  sothanG_LAMVIEC: string
  sothanG_BB: string
  bb: string
  bB_A: string
  bB_B: string
  bB_C: string
  bB_D: string
  bB_OX: string
  bB_HS: string
  ro: string
  o: string
  pt: string
  nO2: string
  th: string
  om: string
  co: string
  p: string
  kt: string
  r1: string
  nO1: string
  khh: string
  qs: string
  ts: string
  tnld: string
  dq: string
  ds: string
  st: string
  pd: string
}

interface Props {
  data: ReportData[]
  year: number
  factory: string
}

const formatDate = (dateStr: string) => {
  if (!dateStr) return ''
  const d = new Date(dateStr)
  return `${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}/${d.getFullYear()}`
}

const formatNum = (val: string) => {
  if (!val) return ''
  const num = parseFloat(val)
  return num === Math.floor(num) ? String(Math.floor(num)) : val
}

const mergedHeaderStyles = StyleSheet.create({
  ...styles,
  mergedCell: {
    borderRightWidth: 0.5,
    borderRightColor: '#000',
    borderRightStyle: 'solid',
    padding: 2,
    fontSize: 7,
    textAlign: 'center',
    justifyContent: 'center',
    minHeight: 30,
    fontWeight: 'bold',
  },
})

const TableHeader = () => (
  <>
    <View style={{ flexDirection: 'row', backgroundColor: '#f0f0f0', borderBottom: '0.5px solid #000' }}>
      {/* Các cột merge 2 dòng */}
      <View style={[mergedHeaderStyles.mergedCell, { width: '3%' }]}>
        <Text>STT</Text>
        <Text style={styles.chineseText}>序號</Text>
      </View>
      <View style={[mergedHeaderStyles.mergedCell, { width: '12%' }]}>
        <Text>Họ Tên</Text>
        <Text style={styles.chineseText}>姓名</Text>
      </View>
      <View style={[mergedHeaderStyles.mergedCell, { width: '4%' }]}>
        <Text>Số thẻ</Text>
        <Text style={styles.chineseText}>工號</Text>
      </View>
      <View style={[mergedHeaderStyles.mergedCell, { width: '6%' }]}>
        <Text>Ngày</Text>
        <Text>vào</Text>
        <Text style={styles.chineseText}>進廠日</Text>
        <Text style={styles.chineseText}>期</Text>
      </View>
      <View style={[mergedHeaderStyles.mergedCell, { width: '7%' }]}>
        <Text>Chức vụ</Text>
        <Text style={styles.chineseText}>職務</Text>
      </View>
      <View style={[mergedHeaderStyles.mergedCell, { width: '4%' }]}>
        <Text>Số tháng</Text>
        <Text>làm việc</Text>
        <Text style={styles.chineseText}>工作月數</Text>
      </View>
      <View style={[mergedHeaderStyles.mergedCell, { width: '4%' }]}>
        <Text>Số tháng</Text>
        <Text>bình bầu</Text>
        <Text style={styles.chineseText}>考核月數</Text>
      </View>
      <View style={[mergedHeaderStyles.mergedCell, { width: '3%' }]}>
        <Text>BB</Text>
        <Text>Năm</Text>
        <Text style={styles.chineseText}>年考核</Text>
      </View>
      
      {/* Header "Bình bầu" - có sub-columns bên dưới */}
      <View style={{ width: '15%', flexDirection: 'column', borderRightWidth: 0.5, borderRightColor: '#000' }}>
        <View style={{ padding: 2, fontSize: 7, textAlign: 'center', justifyContent: 'center', borderBottomWidth: 0.5, borderBottomColor: '#000', minHeight: 20, fontWeight: 'bold' }}>
          <Text>Bình bầu</Text>
          <Text style={styles.chineseText}>考核</Text>
        </View>
        <View style={{ flexDirection: 'row', minHeight: 20 }}>
          <View style={[styles.tableCell, { width: '14.286%', borderBottomWidth: 0, minHeight: 20, fontWeight: 'bold' }]}><Text>A</Text></View>
          <View style={[styles.tableCell, { width: '14.286%', borderBottomWidth: 0, minHeight: 20, fontWeight: 'bold' }]}><Text>B</Text></View>
          <View style={[styles.tableCell, { width: '14.286%', borderBottomWidth: 0, minHeight: 20, fontWeight: 'bold' }]}><Text>C</Text></View>
          <View style={[styles.tableCell, { width: '14.286%', borderBottomWidth: 0, minHeight: 20, fontWeight: 'bold' }]}><Text>D</Text></View>
          <View style={[styles.tableCell, { width: '14.286%', borderBottomWidth: 0, minHeight: 20, fontWeight: 'bold' }]}><Text>OX</Text></View>
          <View style={[styles.tableCell, { width: '14.286%', borderBottomWidth: 0, minHeight: 20, fontWeight: 'bold' }]}><Text>HS</Text></View>
          <View style={[styles.tableCell, { width: '14.284%', borderRightWidth: 0, borderBottomWidth: 0, minHeight: 15, fontWeight: 'bold' }]}><Text>OM</Text></View>
        </View>
      </View>
      
      {/* Header "Loại và số ngày nghỉ" - có sub-columns bên dưới */}
      <View style={{ width: '35%', flexDirection: 'column' }}>
        <View style={{ padding: 2, fontSize: 7, textAlign: 'center', justifyContent: 'center', borderBottomWidth: 0.5, borderBottomColor: '#000', borderRightWidth: 0.5, borderRightColor: '#000', minHeight: 15, fontWeight: 'bold' }}>
          <Text>Loại và số ngày nghỉ</Text>
          <Text style={styles.chineseText}>休假天數及分類</Text>
        </View>
        <View style={{ flexDirection: 'row', minHeight: 15 }}>
          <View style={[styles.tableCell, { width: '6.5%', borderBottomWidth: 0, minHeight: 15, fontWeight: 'bold' }]}><Text style={styles.redText}>RO</Text></View>
          <View style={[styles.tableCell, { width: '6.5%', borderBottomWidth: 0, minHeight: 15, fontWeight: 'bold' }]}><Text>CO</Text></View>
          <View style={[styles.tableCell, { width: '6.5%', borderBottomWidth: 0, minHeight: 15, fontWeight: 'bold' }]}><Text style={styles.redText}>O</Text></View>
          <View style={[styles.tableCell, { width: '6.5%', borderBottomWidth: 0, minHeight: 15, fontWeight: 'bold' }]}><Text style={styles.redText}>PT</Text></View>
          <View style={[styles.tableCell, { width: '6.5%', borderBottomWidth: 0, minHeight: 15, fontWeight: 'bold' }]}><Text style={styles.redText}>TH</Text></View>
          <View style={[styles.tableCell, { width: '6.5%', borderBottomWidth: 0, minHeight: 15, fontWeight: 'bold' }]}>
            <Text style={styles.redText}>PL</Text>
            <Text style={styles.redText}>NO2</Text>
          </View>
          <View style={[styles.tableCell, { width: '6.5%', borderBottomWidth: 0, minHeight: 15, fontWeight: 'bold' }]}><Text>No1</Text></View>
          <View style={[styles.tableCell, { width: '8%', borderBottomWidth: 0, minHeight: 15, fontWeight: 'bold' }]}><Text>KTha</Text></View>
          <View style={[styles.tableCell, { width: '6.5%', borderBottomWidth: 0, minHeight: 15, fontWeight: 'bold' }]}><Text>QS</Text></View>
          <View style={[styles.tableCell, { width: '6.5%', borderBottomWidth: 0, minHeight: 15, fontWeight: 'bold' }]}><Text>TS</Text></View>
          <View style={[styles.tableCell, { width: '10.5%', borderBottomWidth: 0, minHeight: 15, fontWeight: 'bold' }]}>
            <Text>TNLD</Text>
          </View>
          <View style={[styles.tableCell, { width: '6.5%', borderBottomWidth: 0, minHeight: 15, fontWeight: 'bold' }]}><Text>Dq</Text></View>
          <View style={[styles.tableCell, { width: '6.5%', borderBottomWidth: 0, minHeight: 15, fontWeight: 'bold' }]}><Text>Ds</Text></View>
          <View style={[styles.tableCell, { width: '10.5%', borderBottomWidth: 0, borderRightWidth: 0.5, minHeight: 15, fontWeight: 'bold' }]}><Text>ST</Text></View>
        </View>
      </View>
      
      {/* Cột "Ghi chú" merge 2 dòng */}
      <View style={[mergedHeaderStyles.mergedCell, styles.tableCellNoBorder, { width: '2%' }]}>
        <Text>Ghi chú</Text>
        <Text style={styles.chineseText}>備註</Text>
      </View>
    </View>
  </>
)

const PageHeader = ({ year, department }: { year: number; department: string }) => (
  <>
    <View style={styles.headerInfo}>
      <Text style={styles.companyName}>CÔNG TY TNHH TỶ XUÂN</Text>
      <Text style={[styles.companyName, styles.chineseText]}>億春責任有限公司</Text>
      <Text>Đơn vị: Phòng nhân sự</Text>
      <Text style={styles.chineseText}>單位：人事</Text>
    </View>

    <View style={styles.title}>
      <Text>DANH SÁCH BÌNH BẦU CB_CNV - KHU B</Text>
      <Text style={styles.chineseText}>B廠區-幹部-員工ABC考核名單</Text>
    </View>

    <View style={styles.subtitle}>
      <Text>Năm {year} <Text style={styles.chineseText}>年</Text></Text>
    </View>

    <View style={styles.donviLabel}>
      <Text>Đơn vị <Text style={styles.chineseText}>單位</Text>: {department}</Text>
    </View>
  </>
)

export const EndYearRatingReport = ({ data, year, factory }: Props) => {
  const rowsPerPage = 20

  const groupedData: { department: string; items: ReportData[] }[] = []
  const groups = new Map<string, ReportData[]>()
  
  data.forEach(item => {
    const dept = item.donvi || 'Unknown'
    if (!groups.has(dept)) {
      groups.set(dept, [])
    }
    groups.get(dept)!.push(item)
  })
  
  const sortedGroups = Array.from(groups.entries()).sort((a, b) => a[0].localeCompare(b[0]))
  
  sortedGroups.forEach(([dept, items]) => {
    groupedData.push({ department: dept, items })
  })

  let totalPages = 0
  groupedData.forEach(group => {
    totalPages += Math.ceil(group.items.length / rowsPerPage)
  })

  let currentPageNumber = 0
  let globalSTT = 1

  return (
    <Document>
      {groupedData.map((group, groupIndex) => {
        const pages: ReportData[][] = []
        for (let i = 0; i < group.items.length; i += rowsPerPage) {
          pages.push(group.items.slice(i, i + rowsPerPage))
        }

        return pages.map((pageData, pageIndex) => {
          currentPageNumber++
          const isLastPageOfGroup = pageIndex === pages.length - 1

          return (
            <Page key={`${groupIndex}-${pageIndex}`} size="A4" orientation="landscape" style={styles.page}>
              <PageHeader year={year} department={group.department} />

              <View style={styles.table}>
                <TableHeader />

                {pageData.map((item, index) => {
                  const isLastRow = index === pageData.length - 1 && isLastPageOfGroup
                  
                  return (
                    <View key={`${item.sothe}-${index}`} style={isLastRow ? styles.tableRowLast : styles.tableRow} wrap={false}>
                      <View style={[styles.tableCell, { width: '3%' }]}><Text>{globalSTT++}</Text></View>
                      <View style={[styles.tableCell, styles.tableCellLeft, { width: '12%' }]}><Text>{item.hoten}</Text></View>
                      <View style={[styles.tableCell, { width: '4%' }]}><Text>{item.sothe}</Text></View>
                      <View style={[styles.tableCell, { width: '6%' }]}><Text>{formatDate(item.ngayvao)}</Text></View>
                      <View style={[styles.tableCell, { width: '7%' }]}><Text>{item.chucvu}</Text></View>
                      <View style={[styles.tableCell, { width: '4%' }]}><Text>{formatNum(item.sothanG_LAMVIEC)}</Text></View>
                      <View style={[styles.tableCell, { width: '4%' }]}><Text>{formatNum(item.sothanG_BB)}</Text></View>
                      <View style={[styles.tableCell, { width: '3%' }]}><Text>{item.bb}</Text></View>
                      <View style={[styles.tableCell, { width: '2.1429%' }]}><Text>{formatNum(item.bB_A)}</Text></View>
                      <View style={[styles.tableCell, { width: '2.1429%' }]}><Text>{formatNum(item.bB_B)}</Text></View>
                      <View style={[styles.tableCell, { width: '2.1429%' }]}><Text>{formatNum(item.bB_C)}</Text></View>
                      <View style={[styles.tableCell, { width: '2.1429%' }]}><Text>{formatNum(item.bB_D)}</Text></View>
                      <View style={[styles.tableCell, { width: '2.1429%' }]}><Text>{formatNum(item.bB_OX)}</Text></View>
                      <View style={[styles.tableCell, { width: '2.1429%' }]}><Text>{formatNum(item.bB_HS)}</Text></View>
                      <View style={[styles.tableCell, { width: '2.1426%' }]}><Text>{item.om}</Text></View>
                      <View style={[styles.tableCell, { width: '2.275%' }]}><Text>{formatNum(item.ro)}</Text></View>
                      <View style={[styles.tableCell, { width: '2.275%' }]}><Text>{item.co}</Text></View>
                      <View style={[styles.tableCell, { width: '2.275%' }]}><Text>{item.o}</Text></View>
                      <View style={[styles.tableCell, { width: '2.250%' }]}><Text>{item.pt}</Text></View>
                      <View style={[styles.tableCell, { width: '2.250%' }]}><Text>{item.th}</Text></View>
                      <View style={[styles.tableCell, { width: '2.250%' }]}><Text>{item.nO2}</Text></View>
                      <View style={[styles.tableCell, { width: '2.270%' }]}><Text>{item.nO1}</Text></View>
                      <View style={[styles.tableCell, { width: '2.780%' }]}><Text>{item.kt}</Text></View>
                      <View style={[styles.tableCell, { width: '2.275%' }]}><Text>{item.qs}</Text></View>
                      <View style={[styles.tableCell, { width: '2.275%' }]}><Text>{item.ts}</Text></View>
                      <View style={[styles.tableCell, { width: '3.650%' }]}><Text>{item.tnld}</Text></View>
                      <View style={[styles.tableCell, { width: '2.250%' }]}><Text>{item.dq}</Text></View>
                      <View style={[styles.tableCell, { width: '2.270%' }]}><Text>{item.ds}</Text></View>
                      <View style={[styles.tableCell, { width: '3.7%' }]}><Text>{item.st}</Text></View>
                      <View style={[styles.tableCell, styles.tableCellNoBorder, { width: '2%', textAlign: 'center' }]}><Text>{item.pd || ''}</Text></View>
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
                      <Text style={[styles.chineseText, { fontWeight: 'bold' }]}>廠區最高主管</Text>
                    </View>
                    <View style={styles.signatureCell}>
                      <Text style={{ fontWeight: 'bold' }}>Nhân Sự</Text>
                      <Text style={[styles.chineseText, { fontWeight: 'bold' }]}>人事</Text>
                    </View>
                    <View style={styles.signatureCell}>
                      <Text style={{ fontWeight: 'bold' }}>Chủ quản</Text>
                      <Text style={{ fontWeight: 'bold' }}>bộ phận</Text>
                      <Text style={[styles.chineseText, { fontWeight: 'bold' }]}>部門主管</Text>
                    </View>
                    <View style={styles.signatureCell}>
                      <Text style={{ fontWeight: 'bold' }}>Chủ quản/Cán bộ</Text>
                      <Text style={{ fontWeight: 'bold' }}>đơn vị</Text>
                      <Text style={[styles.chineseText, { fontWeight: 'bold' }]}>主管/單位幹部</Text>
                    </View>
                    <View style={[styles.signatureCell, styles.tableCellNoBorder]}>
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
                    <View style={[styles.signatureCell, styles.tableCellNoBorder]}><Text></Text></View>
                  </View>
                </View>
              )}

              <View style={styles.footer}>
                <Text>Page {currentPageNumber} of {totalPages}</Text>
                <View style={{ textAlign: 'center' }}>
                  <Text>B-NS-015B</Text>
                  <Text>Tính pháp theo ngày</Text>
                  <Text style={styles.chineseText}>用天算</Text>
                </View>
              </View>
            </Page>
          )
        })
      })}
    </Document>
  )
}

export default EndYearRatingReport