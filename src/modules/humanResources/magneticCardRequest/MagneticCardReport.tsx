import { Document, Page, Text, View, StyleSheet, Font, Image } from '@react-pdf/renderer'
import type { MagneticCardRequestItem } from './api'

// Register fonts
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
        fontSize: 10,
        padding: 20,
        paddingTop: 130,
    },
    headerFixed: {
        position: 'absolute',
        top: 30,
        left: 20,
        right: 20,
    },
    headerInfo: {
        marginBottom: 5,
        fontSize: 10,
        fontWeight: 'bold',
    },
    companyName: {
        fontWeight: 'bold',
        fontSize: 12,
    },
    chineseText: {
        fontFamily: 'Kaiu',
    },
    titleContainer: {
        textAlign: 'center',
        marginBottom: 10,
        marginTop: 10,
    },
    title: {
        fontSize: 14,
        fontWeight: 'bold',
        marginBottom: 2,
    },
    chineseTitle: {
        fontSize: 12,
        fontWeight: 'bold',
        fontFamily: 'Kaiu',
    },
    table: {
        width: '100%',
        marginTop: 5,
    },
    tableRow: {
        flexDirection: 'row',
        minHeight: 50, // Height for image
        alignItems: 'center',
    },
    tableHeaderRow: {
        backgroundColor: '#fff',
        flexDirection: 'row',
        minHeight: 30,
        alignItems: 'center',
        textAlign: 'center',
        fontWeight: 'bold',
        fontSize: 9,
        borderTop: '0.5px solid #000',
    },
    tableCell: {
        borderRight: '0.5px solid #000',
        borderBottom: '0.5px solid #000',
        padding: 2,
        justifyContent: 'center',
        alignItems: 'center',
        textAlign: 'center',
        height: '100%',
    },
    tableCellFirst: {
        borderLeft: '0.5px solid #000',
    },
    cellText: {
        marginBottom: 2,
    },
    image: {
        width: 40,
        height: 50,
        objectFit: 'cover',
    },
    footer: {
        position: 'absolute',
        bottom: 20,
        left: 20,
        right: 20,
        flexDirection: 'row',
        alignItems: 'center',
    },
    pageNumber: {
        fontSize: 10,
    },
    isoCode: {
        fontSize: 11,
        fontWeight: 'bold',
    },
    signatureSection: {
        marginTop: 20,
        flexDirection: 'row',
        justifyContent: 'space-between',
        paddingLeft: 10,
        paddingRight: 10,
    },
    signatureCol: {
        alignItems: 'center',
        width: '30%',
    },
    signatureTitle: {
        fontSize: 11,
        fontWeight: 'bold',
        marginBottom: 2,
    },
    signatureChinese: {
        fontSize: 11,
        fontFamily: 'Kaiu',
        marginBottom: 40,
        fontWeight: 'bold',
    },
    signatureName: {
        fontSize: 11,
        fontWeight: 'bold',
        marginTop: 10,
    },
})

interface Props {
    data: MagneticCardRequestItem[]
    fromDate: string
    toDate: string
}

const formatDate = (dateStr: string) => {
    if (!dateStr) return ''
    const d = new Date(dateStr)
    if (isNaN(d.getTime())) return dateStr
    return `${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}/${d.getFullYear()}`
}

export const MagneticCardReport = ({ data, fromDate, toDate }: Props) => {
    // Format date for title
    const formattedFromDate = formatDate(fromDate)
    const formattedToDate = formatDate(toDate)

    return (
        <Document>
            <Page size="A4" orientation="landscape" style={styles.page}>
                <View fixed style={styles.headerFixed}>
                    <View style={styles.headerInfo}>
                        <Text style={styles.companyName}>CÔNG TY TNHH TỶ XUÂN</Text>
                        <Text style={[styles.companyName, styles.chineseText]}>億春責任有限公司</Text>
                    </View>

                    <View style={styles.titleContainer}>
                        <Text style={styles.title}>
                            DANH SÁCH NGƯỜI LAO ĐỘNG BỊ MẤT THẺ TỪ HOẶC THẺ TỪ BỊ HƯ - KHU B({formattedFromDate}-{formattedToDate})
                        </Text>
                        <Text style={styles.chineseTitle}>
                            「B 廠區-勞動者弄丟 廠牌或者廠牌損壞名單({formattedFromDate}-{formattedToDate})
                        </Text>
                    </View>
                </View>

                <View style={styles.table}>
                    {/* Header */}
                    <View style={styles.tableHeaderRow} fixed>
                        <View style={[styles.tableCell, styles.tableCellFirst, { width: '5%' }]}>
                            <Text style={styles.cellText}>STT</Text>
                            <Text style={styles.chineseText}>序號</Text>
                        </View>
                        <View style={[styles.tableCell, { width: '10%' }]}>
                            <Text style={styles.cellText}>Hình</Text>
                            <Text style={styles.chineseText}>姓名</Text>
                        </View>
                        <View style={[styles.tableCell, { width: '20%' }]}>
                            <Text style={styles.cellText}>Họ và tên</Text>
                            <Text style={styles.chineseText}>姓名</Text>
                        </View>
                        <View style={[styles.tableCell, { width: '10%' }]}>
                            <Text style={styles.cellText}>Số thẻ</Text>
                            <Text style={styles.chineseText}>工號</Text>
                        </View>
                        <View style={[styles.tableCell, { width: '20%' }]}>
                            <Text style={styles.cellText}>Đơn vị</Text>
                            <Text style={styles.chineseText}>單位</Text>
                        </View>
                        <View style={[styles.tableCell, { width: '10%' }]}>
                            <Text style={styles.cellText}>Ngày mất thẻ</Text>
                            <Text style={styles.chineseText}>日期</Text>
                        </View>
                        <View style={[styles.tableCell, { width: '15%' }]}>
                            <Text style={styles.cellText}>Lý do</Text>
                            <Text style={styles.chineseText}>事由</Text>
                        </View>
                        <View style={[styles.tableCell, { width: '10%' }]}>
                            <Text style={styles.cellText}>Ghi chú</Text>
                            <Text style={styles.chineseText}>備註</Text>
                        </View>
                    </View>

                    {/* Rows */}
                    {data.map((item, index) => (
                        <View key={index} style={styles.tableRow} wrap={false}>
                            <View style={[styles.tableCell, styles.tableCellFirst, { width: '5%' }]}>
                                <Text>{index + 1}</Text>
                            </View>
                            <View style={[styles.tableCell, { width: '10%', padding: 1 }]}>
                                <Image
                                    src={`/HRIS_PersonPhoto/${item.sothE_YEUCAU}.jpg`}
                                    style={styles.image}
                                    cache={false}
                                />
                            </View>
                            <View style={[styles.tableCell, { width: '20%', alignItems: 'flex-start', paddingLeft: 5 }]}>
                                <Text>{item.hoteN_YEUCAU}</Text>
                            </View>
                            <View style={[styles.tableCell, { width: '10%' }]}>
                                <Text>{item.sothE_YEUCAU}</Text>
                            </View>
                            <View style={[styles.tableCell, { width: '20%', alignItems: 'flex-start', paddingLeft: 5 }]}>
                                <Text>{item.donvI_YEUCAU}</Text>
                            </View>
                            <View style={[styles.tableCell, { width: '10%' }]}>
                                <Text>{formatDate(item.ngaY_MATTHE || '')}</Text>
                            </View>
                            <View style={[styles.tableCell, { width: '15%' }]}>
                                <Text>{item.lydo}</Text>
                            </View>
                            <View style={[styles.tableCell, { width: '10%' }]}>
                                <Text>{item.ghichu}</Text>
                            </View>
                        </View>
                    ))}
                </View>

                {/* Signature Section */}
                <View style={styles.signatureSection} wrap={false}>
                    <View style={styles.signatureCol}>
                        <Text style={styles.signatureTitle}>Ban Giám Đốc</Text>
                        <Text style={styles.signatureChinese}>主管部</Text>
                        <Text style={styles.signatureName}>Nguyễn Việt Trung</Text>
                    </View>
                    <View style={styles.signatureCol}>
                        <Text style={styles.signatureTitle}>Bộ Phận Nhân Sự</Text>
                        <Text style={styles.signatureChinese}>人事部門</Text>
                    </View>
                    <View style={styles.signatureCol}>
                        <Text style={styles.signatureTitle}>Lập biểu</Text>
                        <Text style={styles.signatureChinese}>製表</Text>
                    </View>
                </View>

                {/* Footer */}
                <View style={styles.footer} fixed>
                    <View style={{ flex: 1 }} />
                    <View style={{ flex: 1, alignItems: 'center' }}>
                        <Text style={styles.pageNumber} render={({ pageNumber, totalPages }) => `${pageNumber}/${totalPages}`} />
                    </View>
                    <View style={{ flex: 1, alignItems: 'flex-end' }}>
                        <Text style={styles.isoCode}>B-NS-073A</Text>
                    </View>
                </View>
            </Page>
        </Document>
    )
}
