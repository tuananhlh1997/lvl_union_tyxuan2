import { Document, Page, Text, View, StyleSheet, Font } from '@react-pdf/renderer'
import { type YearRating } from './api'

// Register local Times New Roman font
Font.register({
  family: 'Times',
  fonts: [
    {
      src: '/src/assets/fonts/times.ttf',
      fontWeight: 'normal',
    },
    {
      src: '/src/assets/fonts/timesbd.ttf',
      fontWeight: 'bold',
    },
    {
      src: '/src/assets/fonts/timesi.ttf',
      fontStyle: 'italic',
    },
    {
      src: '/src/assets/fonts/timesbi.ttf',
      fontWeight: 'bold',
      fontStyle: 'italic',
    },
  ],
})

// Register Chinese font
Font.register({
  family: 'Kaiu',
  src: '/src/assets/fonts/kaiu.ttf',
})

const styles = StyleSheet.create({
  page: {
    fontFamily: 'Times',
    fontSize: 11,
    padding: 15,
    display: 'flex',
    flexDirection: 'column',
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
  headerRight: {
    fontSize: 9,
    textAlign: 'right',
  },
  companyName: {
    fontWeight: 'bold',
    fontSize: 10,
  },
  title: {
    textAlign: 'center',
    fontSize: 13,
    fontWeight: 'bold',
    marginBottom: 8,
    lineHeight: 1.3,
  },
  departmentInfo: {
    fontSize: 9,
    marginBottom: 8,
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
    borderBottom: 'none',
    minHeight: 18,
  },
  tableHeaderRow: {
    backgroundColor: '#f2f2f2',
    flexDirection: 'row',
  },
  tableHeaderRowWithBorder: {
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
    overflow: 'hidden',
  },
  tableCellSTT: {
    width: '3%',
    height: 18,
  },
  tableCellName: {
    width: '18%',
    textAlign: 'left',
    paddingLeft: 3,
    height: 18,
  },
  tableCellMSNV: {
    width: '6.5%',
    height: 18,
  },
  tableCellDate: {
    width: '7.5%',
    height: 18,
  },
  tableCellUnit: {
    width: '10%',
    height: 18,
  },
  tableCellMonth: {
    width: '3%',
    height: 18,
  },
  tableCellTotal: {
    width: '3%',
    height: 18,
  },
  tableCellYear: {
    width: '2.5%',
    height: 18,
    borderRightWidth: 0,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  },
  tableCellYearText: {
    paddingTop: 5,
    textAlign: 'center',
  },
  headerCellMerged: {
    height: 36,
  },
  headerCellWithSub: {
    height: 18,
    borderBottomWidth: 0,
  },
  signature: {
    marginTop: 8,
    textAlign: 'right',
    paddingRight: 20,
    fontSize: 9,
    fontWeight: 'bold',
  },
  chineseText: {
    fontFamily: 'Kaiu',
  },
  spacer: {
    flex: 1,
  },
})

interface YearRatingReportProps {
  data: YearRating[]
  year: number
  department?: string
  searchType: string
}

// Component for table header (reusable for each page)
const TableHeader = () => (
  <View>
    {/* Header Row 1 */}
    <View style={styles.tableHeaderRow}>
      <View style={[styles.tableCell, styles.tableCellSTT, { height: 18 }]}>
        <Text style={{ fontWeight: 'bold' }}>STT</Text>
        <Text style={[styles.chineseText, { fontWeight: 'bold' }]}>序號</Text>
      </View>
      <View style={[styles.tableCell, styles.tableCellName, { height: 18 }]}>
        <Text style={{ fontWeight: 'bold' }}>Họ tên</Text>
        <Text style={[styles.chineseText, { fontWeight: 'bold' }]}>姓名</Text>
      </View>
      <View style={[styles.tableCell, styles.tableCellMSNV, { height: 18 }]}>
        <Text style={{ fontWeight: 'bold' }}>MSNV</Text>
        <Text style={[styles.chineseText, { fontWeight: 'bold' }]}>工號</Text>
      </View>
      <View style={[styles.tableCell, styles.tableCellDate, { height: 18 }]}>
        <Text style={{ fontWeight: 'bold' }}>Ngày vào</Text>
        <Text style={[styles.chineseText, { fontWeight: 'bold' }]}>進廠日</Text>
      </View>
      <View style={[styles.tableCell, styles.tableCellUnit, { height: 18 }]}>
        <Text style={{ fontWeight: 'bold' }}>Đơn vị</Text>
        <Text style={[styles.chineseText, { fontWeight: 'bold' }]}>單位</Text>
      </View>
      <View style={[styles.tableCell, styles.tableCellMonth, { height: 18 }]}><Text style={{ fontWeight: 'bold' }}>T1</Text></View>
      <View style={[styles.tableCell, styles.tableCellMonth, { height: 18 }]}><Text style={{ fontWeight: 'bold' }}>T2</Text></View>
      <View style={[styles.tableCell, styles.tableCellMonth, { height: 18 }]}><Text style={{ fontWeight: 'bold' }}>T3</Text></View>
      <View style={[styles.tableCell, styles.tableCellMonth, { height: 18 }]}><Text style={{ fontWeight: 'bold' }}>T4</Text></View>
      <View style={[styles.tableCell, styles.tableCellMonth, { height: 18 }]}><Text style={{ fontWeight: 'bold' }}>T5</Text></View>
      <View style={[styles.tableCell, styles.tableCellMonth, { height: 18 }]}><Text style={{ fontWeight: 'bold' }}>T6</Text></View>
      <View style={[styles.tableCell, styles.tableCellMonth, { height: 18 }]}><Text style={{ fontWeight: 'bold' }}>T7</Text></View>
      <View style={[styles.tableCell, styles.tableCellMonth, { height: 18 }]}><Text style={{ fontWeight: 'bold' }}>T8</Text></View>
      <View style={[styles.tableCell, styles.tableCellMonth, { height: 18 }]}><Text style={{ fontWeight: 'bold' }}>T9</Text></View>
      <View style={[styles.tableCell, styles.tableCellMonth, { height: 18 }]}><Text style={{ fontWeight: 'bold' }}>T10</Text></View>
      <View style={[styles.tableCell, styles.tableCellMonth, { height: 18 }]}><Text style={{ fontWeight: 'bold' }}>T11</Text></View>
      <View style={[styles.tableCell, styles.tableCellMonth, { height: 18 }]}><Text style={{ fontWeight: 'bold' }}>T12</Text></View>
      <View style={[styles.tableCell, { width: '12%', height: 18, borderBottomWidth: 1 }]}>
        <Text style={{ fontWeight: 'bold' }}>Tổng cộng</Text>
      </View>
      <View style={[styles.tableCell, styles.tableCellYear, { height: 18 }]}>
        <Text style={[styles.tableCellYearText, { fontWeight: 'bold' }]}>Năm</Text>
      </View>
    </View>

    {/* Header Row 2 - Only for A, B, C, OX */}
    <View style={styles.tableHeaderRowWithBorder}>
      <View style={[styles.tableCell, styles.tableCellSTT, { borderTopWidth: 0 }]}></View>
      <View style={[styles.tableCell, styles.tableCellName, { borderTopWidth: 0 }]}></View>
      <View style={[styles.tableCell, styles.tableCellMSNV, { borderTopWidth: 0 }]}></View>
      <View style={[styles.tableCell, styles.tableCellDate, { borderTopWidth: 0 }]}></View>
      <View style={[styles.tableCell, styles.tableCellUnit, { borderTopWidth: 0 }]}></View>
      <View style={[styles.tableCell, styles.tableCellMonth, { borderTopWidth: 0 }]}></View>
      <View style={[styles.tableCell, styles.tableCellMonth, { borderTopWidth: 0 }]}></View>
      <View style={[styles.tableCell, styles.tableCellMonth, { borderTopWidth: 0 }]}></View>
      <View style={[styles.tableCell, styles.tableCellMonth, { borderTopWidth: 0 }]}></View>
      <View style={[styles.tableCell, styles.tableCellMonth, { borderTopWidth: 0 }]}></View>
      <View style={[styles.tableCell, styles.tableCellMonth, { borderTopWidth: 0 }]}></View>
      <View style={[styles.tableCell, styles.tableCellMonth, { borderTopWidth: 0 }]}></View>
      <View style={[styles.tableCell, styles.tableCellMonth, { borderTopWidth: 0 }]}></View>
      <View style={[styles.tableCell, styles.tableCellMonth, { borderTopWidth: 0 }]}></View>
      <View style={[styles.tableCell, styles.tableCellMonth, { borderTopWidth: 0 }]}></View>
      <View style={[styles.tableCell, styles.tableCellMonth, { borderTopWidth: 0 }]}></View>
      <View style={[styles.tableCell, styles.tableCellMonth, { borderTopWidth: 0 }]}></View>
      <View style={[styles.tableCell, styles.tableCellTotal]}><Text style={{ fontWeight: 'bold' }}>A</Text></View>
      <View style={[styles.tableCell, styles.tableCellTotal]}><Text style={{ fontWeight: 'bold' }}>B</Text></View>
      <View style={[styles.tableCell, styles.tableCellTotal]}><Text style={{ fontWeight: 'bold' }}>C</Text></View>
      <View style={[styles.tableCell, styles.tableCellTotal]}><Text style={{ fontWeight: 'bold' }}>OX</Text></View>
      <View style={[styles.tableCell, styles.tableCellYear, { borderTopWidth: 0 }]}></View>
    </View>
  </View>
)

// Component for page header
const PageHeader = ({ year }: { year: number }) => (
  <>
    <View style={styles.headerInfo}>
      <View style={styles.headerLeft}>
        <Text style={styles.companyName}>CÔNG TY TNHH TỶ XUÂN</Text>
        <Text style={[styles.companyName, styles.chineseText]}>億春責任有限公司</Text>
        <Text>Đơn vị: Phòng nhân sự</Text>
        <Text style={styles.chineseText}>單位：人事</Text>
      </View>
      <View style={styles.headerRight}>
        <Text>Ngày lập biểu: {new Date().toLocaleDateString('vi-VN')}</Text>
      </View>
    </View>

    <View style={styles.title}>
      <Text>DANH SÁCH BÌNH BẦU CB - CNV</Text>
      <Text style={styles.chineseText}>幹部-員工考核名單</Text>
      <Text>Năm {year}</Text>
    </View>
  </>
)

export const YearRatingReport = ({ data, year, department, searchType }: YearRatingReportProps) => {
  // Group data by department if searchType is by factory
  const groupedData: { department: string; items: YearRating[] }[] = []
  
  if (searchType === 'factory') {
    // Group by department_ID (department/unit)
    const groups = new Map<string, YearRating[]>()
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
  } else {
    // Single group for other search types
    groupedData.push({ department: department || '', items: data })
  }

  const rowsPerPage = 30

  return (
    <Document>
      {groupedData.map((group, groupIndex) => {
        // Split each group into pages
        const pages: YearRating[][] = []
        for (let i = 0; i < group.items.length; i += rowsPerPage) {
          pages.push(group.items.slice(i, i + rowsPerPage))
        }

        return pages.map((pageData, pageIndex) => {
          const isFirstPageOfGroup = pageIndex === 0
          const isLastPageOfGroup = pageIndex === pages.length - 1
          const isLastGroup = groupIndex === groupedData.length - 1

          return (
            <Page key={`${groupIndex}-${pageIndex}`} size="A4" orientation="portrait" style={styles.page}>
              <PageHeader year={year} />

              {group.department && (
                <View style={styles.departmentInfo}>
                  <Text>Đơn vị: {group.items[0]?.department_ID}</Text>
                </View>
              )}

              <View style={styles.table}>
                <TableHeader />

                {/* Data rows */}
                {pageData.map((item, index) => {
                  const currentIndex = pageIndex * rowsPerPage + index + 1
                  const isLastRow = index === pageData.length - 1
                  return (
                    <View key={item.person_Serial_Key} style={isLastRow ? styles.tableRowLast : styles.tableRow} wrap={false}>
                      <View style={[styles.tableCell, styles.tableCellSTT]}><Text>{currentIndex}</Text></View>
                      <View style={[styles.tableCell, styles.tableCellName]}><Text>{item.person_Name}</Text></View>
                      <View style={[styles.tableCell, styles.tableCellMSNV]}><Text>{item.person_ID}</Text></View>
                      <View style={[styles.tableCell, styles.tableCellDate]}><Text>{item.date_Come_In}</Text></View>
                      <View style={[styles.tableCell, styles.tableCellUnit]}><Text>{item.department_ID}</Text></View>
                        <View style={[styles.tableCell, styles.tableCellMonth]}><Text>{item.t1}</Text></View>
                      <View style={[styles.tableCell, styles.tableCellMonth]}><Text>{item.t2}</Text></View>
                      <View style={[styles.tableCell, styles.tableCellMonth]}><Text>{item.t3}</Text></View>
                      <View style={[styles.tableCell, styles.tableCellMonth]}><Text>{item.t4}</Text></View>
                      <View style={[styles.tableCell, styles.tableCellMonth]}><Text>{item.t5}</Text></View>
                      <View style={[styles.tableCell, styles.tableCellMonth]}><Text>{item.t6}</Text></View>
                      <View style={[styles.tableCell, styles.tableCellMonth]}><Text>{item.t7}</Text></View>
                      <View style={[styles.tableCell, styles.tableCellMonth]}><Text>{item.t8}</Text></View>
                      <View style={[styles.tableCell, styles.tableCellMonth]}><Text>{item.t9}</Text></View>
                      <View style={[styles.tableCell, styles.tableCellMonth]}><Text>{item.t10}</Text></View>
                      <View style={[styles.tableCell, styles.tableCellMonth]}><Text>{item.t11}</Text></View>
                      <View style={[styles.tableCell, styles.tableCellMonth]}><Text>{item.t12}</Text></View>
                      <View style={[styles.tableCell, styles.tableCellTotal]}><Text>{item.a === '0' ? '' : item.a}</Text></View>
                      <View style={[styles.tableCell, styles.tableCellTotal]}><Text>{item.b === '0' ? '' : item.b}</Text></View>
                      <View style={[styles.tableCell, styles.tableCellTotal]}><Text>{item.c === '0' ? '' : item.c}</Text></View>
                      <View style={[styles.tableCell, styles.tableCellTotal]}><Text>{item.ox === '0' ? '' : item.ox}</Text></View>
                      <View style={[styles.tableCell, styles.tableCellYear]}><Text></Text></View>
                    </View>
                  )
                })}
              </View>

              {isLastPageOfGroup && (
                <View style={styles.signature}>
                  <Text>LẬP BIỂU</Text>
                </View>
              )}
            </Page>
          )
        })
      })}
    </Document>
  )
}
