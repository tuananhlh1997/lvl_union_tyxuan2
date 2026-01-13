import React from 'react';
import { Document, Page, Text, View, StyleSheet, Font } from '@react-pdf/renderer';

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
    fontSize: 8,
    padding: 8,
  },
  table: {
    width: '100%',
    border: '0.5px solid #000',
  },
  tableRow: {
    flexDirection: 'row',
    borderBottom: '0.5px solid #000',
    minHeight: 14,
  },
  tableRowLast: {
    flexDirection: 'row',
    minHeight: 14,
  },
  tableCell: {
    borderRightWidth: 0.5,
    borderRightColor: '#000',
    borderRightStyle: 'solid',
    padding: 2,
    fontSize: 6,
    textAlign: 'center',
    justifyContent: 'center',
  },
  tableCellNoBorder: {
    borderRightWidth: 0,
  },
  headerCell: {
    fontWeight: 'bold',
    fontSize: 6,
  },
});

interface EndYearRatingDetailReportProps {
  data: any[];
  year: number;
}

const MyDocument: React.FC<EndYearRatingDetailReportProps> = ({ data, year }) => {
  // Group by person
  const groupedByPerson: Record<string, any[]> = {}
  data.forEach((item: any) => {
    const key = item.sothe?.trim() || ''
    if (!groupedByPerson[key]) {
      groupedByPerson[key] = []
    }
    groupedByPerson[key].push(item)
  })

  // Sort by donvi and sothe
  const sortedPersons = Object.entries(groupedByPerson).sort((a, b) => {
    const donviA = a[1][0]?.donvi || ''
    const donviB = b[1][0]?.donvi || ''
    if (donviA !== donviB) return donviA.localeCompare(donviB)
    return a[0].localeCompare(b[0])
  })

  // Group persons by department for same page
  const pages: any[][] = []
  let currentPage: any[] = []
  let currentDonvi = ''

  sortedPersons.forEach(([sothe, personData]) => {
    const donvi = personData[0]?.donvi || ''
    
    if (donvi !== currentDonvi && currentPage.length > 0) {
      pages.push(currentPage)
      currentPage = []
    }
    
    currentPage.push([sothe, personData])
    currentDonvi = donvi
    
    if (currentPage.length >= 3) {
      pages.push(currentPage)
      currentPage = []
      currentDonvi = donvi
    }
  })
  
  if (currentPage.length > 0) {
    pages.push(currentPage)
  }

  return (
  <Document>
    {pages.map((pagePersons, pageIndex) => (
    <Page key={`page-${pageIndex}`} size="A4" orientation="portrait" style={styles.page}>
      {pagePersons.map(([sothe, personData], personIndexInPage) => {
        const months = Array.from({ length: 12 }, (_, i) => `${String(i + 1).padStart(2, '0')}-${year}`);
        const monthMap: Record<string, any> = {}
        personData.forEach((item: any) => { if (item.thanG_NAM) monthMap[item.thanG_NAM] = item })
        const firstItem = personData[0]

        return (
      <View key={`person-${personIndexInPage}`} style={{ marginBottom: personIndexInPage < pagePersons.length - 1 ? 8 : 0, borderBottom: personIndexInPage < pagePersons.length - 1 ? '1px solid #000' : 'none', paddingBottom: personIndexInPage < pagePersons.length - 1 ? 8 : 0 }}>
      <View style={styles.table}>
        <View style={styles.tableRow}>
          <View style={[styles.tableCell, styles.headerCell, { width: '18%' }]}><Text>CÔNG TY TNHH TỶ XUÂN</Text></View>
          <View style={[styles.tableCell, styles.headerCell, { width: '15%' }]}><Text>MSNV: {firstItem?.sothe?.trim() || ''}</Text></View>
          <View style={[styles.tableCell, styles.headerCell, { width: '25%' }]}><Text>TÊN: {firstItem?.hoten || ''}</Text></View>
          <View style={[styles.tableCell, styles.headerCell, { width: '20%' }]}><Text>ĐƠN VỊ: {firstItem?.donvi || ''}</Text></View>
          <View style={[styles.tableCell, styles.headerCell, { width: '10%' }]}><Text>NĂM: {year}</Text></View>
          <View style={[styles.tableCell, styles.headerCell, styles.tableCellNoBorder, { width: '10%' }]}><Text>BÌNH BẦU: {firstItem?.xeploai || ''}</Text></View>
        </View>
        <View style={styles.tableRow}>
          <View style={[styles.tableCell, styles.headerCell, { width: '6%' }]}><Text>Tháng</Text></View>
          <View style={[styles.tableCell, styles.headerCell, { width: '24%' }]}><Text>BÌNH BẦU</Text></View>
          <View style={[styles.tableCell, styles.headerCell, { width: '66%' }]}><Text>LOẠI VÀ SỐ NGÀY NGHỈ</Text></View>
          <View style={[styles.tableCell, styles.headerCell, styles.tableCellNoBorder, { width: '3.8%' }]}><Text>GHI{' '}CHÚ</Text></View>
        </View>
        <View style={styles.tableRow}>
          <View style={[styles.tableCell, { width: '6%' }]}><Text></Text></View>
          <View style={[styles.tableCell, styles.headerCell, { width: '4%' }]}><Text>A</Text></View>
          <View style={[styles.tableCell, styles.headerCell, { width: '4%' }]}><Text>B</Text></View>
          <View style={[styles.tableCell, styles.headerCell, { width: '4%' }]}><Text>C</Text></View>
          <View style={[styles.tableCell, styles.headerCell, { width: '4%' }]}><Text>D</Text></View>
          <View style={[styles.tableCell, styles.headerCell, { width: '4%' }]}><Text>HS</Text></View>
          <View style={[styles.tableCell, styles.headerCell, { width: '4%' }]}><Text>OX</Text></View>
          <View style={[styles.tableCell, styles.headerCell, { width: '4.7%' }]}><Text>OM</Text></View>
          <View style={[styles.tableCell, styles.headerCell, { width: '4.7%' }]}><Text>RO</Text></View>
          <View style={[styles.tableCell, styles.headerCell, { width: '4.7%' }]}><Text>CO</Text></View>
          <View style={[styles.tableCell, styles.headerCell, { width: '4.7%' }]}><Text>O</Text></View>
          <View style={[styles.tableCell, styles.headerCell, { width: '4.7%' }]}><Text>TH</Text></View>
          <View style={[styles.tableCell, styles.headerCell, { width: '4.7%' }]}><Text>Pt</Text></View>
          <View style={[styles.tableCell, styles.headerCell, { width: '4.7%' }]}><Text>No1</Text></View>
          <View style={[styles.tableCell, styles.headerCell, { width: '4.7%' }]}><Text>KT</Text></View>
          <View style={[styles.tableCell, styles.headerCell, { width: '4.7%' }]}><Text>QS</Text></View>
          <View style={[styles.tableCell, styles.headerCell, { width: '4.7%' }]}><Text>TS</Text></View>
          <View style={[styles.tableCell, styles.headerCell, { width: '4.7%' }]}><Text>TNLD</Text></View>
          <View style={[styles.tableCell, styles.headerCell, { width: '4.7%' }]}><Text>Dq</Text></View>
          <View style={[styles.tableCell, styles.headerCell, { width: '4.7%' }]}><Text>Ds</Text></View>
          <View style={[styles.tableCell, styles.headerCell, { width: '4.7%' }]}><Text>ST</Text></View>
          <View style={[styles.tableCell, styles.headerCell, styles.tableCellNoBorder, { width: '4%' }]}><Text></Text></View>
        </View>
        {months.map((month, index) => {
          const monthData = monthMap[month] || {};
          return (
            <View key={month} style={index === 11 ? styles.tableRowLast : styles.tableRow}>
              <View style={[styles.tableCell, { width: '6%' }]}><Text>{month}</Text></View>
              <View style={[styles.tableCell, { width: '4%' }]}><Text>{monthData.bB_A || ''}</Text></View>
              <View style={[styles.tableCell, { width: '4%' }]}><Text>{monthData.bB_B || ''}</Text></View>
              <View style={[styles.tableCell, { width: '4%' }]}><Text>{monthData.bB_C || ''}</Text></View>
              <View style={[styles.tableCell, { width: '4%' }]}><Text>{monthData.bB_D || ''}</Text></View>
              <View style={[styles.tableCell, { width: '4%' }]}><Text>{monthData.bB_HS || ''}</Text></View>
              <View style={[styles.tableCell, { width: '4%' }]}><Text>{monthData.bB_OX || ''}</Text></View>
              <View style={[styles.tableCell, { width: '4.7%' }]}><Text>{monthData.om || ''}</Text></View>
              <View style={[styles.tableCell, { width: '4.7%' }]}><Text>{monthData.ro || ''}</Text></View>
              <View style={[styles.tableCell, { width: '4.7%' }]}><Text>{monthData.co || ''}</Text></View>
              <View style={[styles.tableCell, { width: '4.7%' }]}><Text>{monthData.o || ''}</Text></View>
              <View style={[styles.tableCell, { width: '4.7%' }]}><Text>{monthData.th || ''}</Text></View>
              <View style={[styles.tableCell, { width: '4.7%' }]}><Text>{monthData.pt || ''}</Text></View>
              <View style={[styles.tableCell, { width: '4.7%' }]}><Text>{monthData.nO1 || ''}</Text></View>
              <View style={[styles.tableCell, { width: '4.7%' }]}><Text>{monthData.kt || ''}</Text></View>
              <View style={[styles.tableCell, { width: '4.7%' }]}><Text>{monthData.qs || ''}</Text></View>
              <View style={[styles.tableCell, { width: '4.7%' }]}><Text>{monthData.ts || ''}</Text></View>
              <View style={[styles.tableCell, { width: '4.7%' }]}><Text>{monthData.tnld || ''}</Text></View>
              <View style={[styles.tableCell, { width: '4.7%' }]}><Text>{monthData.dq || ''}</Text></View>
              <View style={[styles.tableCell, { width: '4.7%' }]}><Text>{monthData.ds || ''}</Text></View>
              <View style={[styles.tableCell, { width: '4.7%' }]}><Text>{monthData.st || ''}</Text></View>
              <View style={[styles.tableCell, styles.tableCellNoBorder, { width: '4%' }]}><Text></Text></View>
            </View>
          );
        })}
      </View>
      </View>
        );
      })}
      <View style={{ position: 'absolute', bottom: 5, left: 0, right: 0, fontSize: 7, textAlign: 'center' }}>
        <Text>Trang {pageIndex + 1} / {pages.length}</Text>
      </View>
    </Page>
    ))}
  </Document>
  );
};

export default MyDocument;
