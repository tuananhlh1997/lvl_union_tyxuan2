import { Document, Page, Text, View, StyleSheet, Font } from '@react-pdf/renderer'
import type { TaxRegistrationBankCardItem } from './api'
import dayjs from 'dayjs'

// Register fonts (using same fonts as PersonnelRequestReport)
Font.register({
    family: 'Times',
    fonts: [
        { src: '/src/assets/fonts/times.ttf', fontWeight: 'normal' },
        { src: '/src/assets/fonts/timesbd.ttf', fontWeight: 'bold' },
        { src: '/src/assets/fonts/timesi.ttf', fontWeight: 'normal', fontStyle: 'italic' },
        { src: '/src/assets/fonts/timesbi.ttf', fontWeight: 'bold', fontStyle: 'italic' },
    ],
})

const styles = StyleSheet.create({
    page: {
        fontFamily: 'Times',
        fontSize: 11,
        padding: 30,
        paddingTop: 30,
        paddingBottom: 20,
    },
    headerBox: {
        borderWidth: 1,
        borderColor: '#000',
        padding: 5,
        width: '35%',
        alignSelf: 'flex-end',
        marginBottom: 10,
        alignItems: 'center',
        justifyContent: 'center',
    },
    headerText: {
        fontSize: 10,
        textAlign: 'center',
        fontStyle: 'italic',
        fontFamily: 'Times',
    },
    titleSection: {
        textAlign: 'center',
        marginBottom: 10,
    },
    nationTitle: {
        fontSize: 12,
        fontWeight: 'bold',
    },
    motto: {
        fontSize: 12,
        fontWeight: 'bold',
        marginBottom: 10,
    },
    formTitle: {
        fontSize: 14,
        fontWeight: 'bold',
        marginBottom: 5,
    },
    formSubtitle: {
        fontSize: 11,
        fontStyle: 'italic',
        marginBottom: 10,
    },
    section: {
        marginBottom: 5,
    },
    row: {
        flexDirection: 'row',
        marginBottom: 4,
        alignItems: 'flex-end', // Align text to bottom to match dotted lines
    },
    label: {
        fontWeight: 'bold',
        marginRight: 5,
    },
    value: {
        flex: 1,
        borderBottomWidth: 1,
        borderBottomColor: '#000',
        borderBottomStyle: 'dotted',
        paddingBottom: 1,
    },
    checkbox: {
        width: 12,
        height: 12,
        borderWidth: 1,
        borderColor: '#000',
        marginLeft: 5,
        marginRight: 5,
        justifyContent: 'center',
        alignItems: 'center',
    },
    checked: {
        fontSize: 10,
        fontWeight: 'bold',
    },
    gridBox: {
        borderWidth: 1,
        borderColor: '#000',
        flexDirection: 'row',
        height: 20,
        width: 300,
    },
    gridCell: {
        width: 20,
        borderRightWidth: 1,
        borderRightColor: '#000',
        justifyContent: 'center',
        alignItems: 'center',
    },
    italicHeader: {
        fontStyle: 'italic',
        fontWeight: 'bold',
        marginTop: 5,
        marginBottom: 5,
    },
    subLabel: {
        marginLeft: 20,
        marginRight: 5,
    },
    signatureSection: {
        marginTop: 20,
        flexDirection: 'row',
        justifyContent: 'space-between',
    },
    signatureCol: {
        width: '45%',
        alignItems: 'center',
    },
    signatureTitle: {
        fontWeight: 'bold',
        fontSize: 11,
    },
    signatureSpace: {
        height: 60,
    },
    footerIds: {
        marginTop: 5,
        fontSize: 10,
        textAlign: 'center',
    },
    pageBreak: {
        marginTop: 0,
        marginBottom: 0,
    }
})

interface Props {
    data: TaxRegistrationBankCardItem[]
}

const ReportPage = ({ item }: { item: TaxRegistrationBankCardItem }) => {
    // Determine if Vietnamese
    const isVN = item.quoctich === 'Việt Nam' || item.quoctich === 'VIET NAM';

    // Split ID digits for grid
    const taxCode = "".padEnd(10, ' '); // Placeholder if any

    return (
        <Page size="A4" style={styles.page}>
            {/* Header Box */}
            <View style={styles.headerBox}>
                <Text style={[styles.headerText, { fontWeight: 'bold', fontStyle: 'normal' }]}>Mẫu số: 05-ĐK-TCT</Text>
                <Text style={styles.headerText}>(Kèm theo Thông tư số 86/2024/TT-BTC ngày 23/12/2024</Text>
                <Text style={styles.headerText}>của Bộ trưởng Bộ Tài chính)</Text>
            </View>

            {/* Title */}
            <View style={styles.titleSection}>
                <Text style={styles.nationTitle}>CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM</Text>
                <Text style={styles.motto}>Độc lập - Tự do - Hạnh phúc</Text>

                <Text style={styles.formTitle}>TỜ KHAI ĐĂNG KÝ THUẾ</Text>
                <Text style={styles.formSubtitle}>(Dùng cho người nộp thuế là cá nhân không kinh doanh trực tiếp đăng ký thuế)</Text>
            </View>

            {/* Section 1 */}
            <View style={styles.section}>
                <View style={styles.row}>
                    <Text style={styles.label}>1. Họ và tên người đăng ký thuế:</Text>
                    <Text style={[styles.value, { textTransform: 'uppercase', fontWeight: 'bold' }]}>{item.hoten}</Text>
                </View>
            </View>

            {/* Section 2 */}
            <View style={styles.section}>
                <Text style={styles.label}>2. Thông tin đại lý thuế (nếu có):</Text>
                <View style={styles.row}>
                    <Text style={styles.subLabel}>2a. Tên:</Text>
                    <Text style={styles.value}></Text>
                </View>
                <View style={styles.row}>
                    <Text style={styles.subLabel}>2b. Mã số thuế:</Text>
                    {/* Grid for Tax Code */}
                    <View style={styles.gridBox}>
                        {Array.from({ length: 13 }).map((_, i) => (
                            <View key={i} style={[styles.gridCell, i === 12 ? { borderRightWidth: 0 } : {}]} />
                        ))}
                    </View>
                </View>
                <View style={styles.row}>
                    <Text style={styles.subLabel}>2c. Hợp đồng đại lý thuế: Số</Text>
                    <Text style={[styles.value, { width: 50, flex: 'none' }]}></Text>
                    <Text style={{ marginLeft: 5, marginRight: 5 }}>Ngày</Text>
                    <Text style={[styles.value, { width: 80, flex: 'none' }]}></Text>
                </View>
            </View>

            {/* Section 3 */}
            <View style={styles.section}>
                <Text style={styles.label}>3. Thông tin đăng ký thuế của cá nhân:</Text>

                {/* Vietnamese Case */}
                <Text style={styles.italicHeader}>&lt;Trường hợp cá nhân đăng ký thuế là người Việt Nam&gt;</Text>

                <View style={styles.row}>
                    <Text style={styles.subLabel}>3.1. Ngày, tháng, năm sinh:</Text>
                    <Text style={styles.value}>{item.ngaysinh ? dayjs(item.ngaysinh).format('DD/MM/YYYY') : ''}</Text>
                </View>
                <View style={styles.row}>
                    <Text style={styles.subLabel}>3.2. Số định danh cá nhân:</Text>
                    <Text style={styles.value}>{item.cccd || item.cmnd || item.iD_TONG}</Text>
                </View>
                <View style={styles.row}>
                    <Text style={styles.subLabel}>3.3. Điện thoại liên hệ:</Text>
                    <Text style={styles.value}>{item.sdt}</Text>
                </View>
                <View style={styles.row}>
                    <Text style={styles.subLabel}>3.4. Email:</Text>
                    <Text style={styles.value}></Text>
                </View>
                <View style={styles.row}>
                    <Text style={styles.subLabel}>3.5. Số định danh cá nhân đã cấp trước đó (trường hợp cá nhân được xác lập lại số định danh cá nhân):</Text>
                    <Text style={styles.value}></Text>
                </View>

                {/* Foreigner Case */}
                <Text style={styles.italicHeader}>&lt;Trường hợp cá nhân là người có quốc tịch nước ngoài hoặc là người có quốc tịch Việt Nam đang sống tại nước ngoài không có số định danh cá nhân:&gt;</Text>

                <View style={styles.row}>
                    <Text style={styles.subLabel}>3.1. Ngày, tháng, năm sinh:</Text>
                    <Text style={[styles.value, { flex: 'none', width: 100 }]}>{!isVN ? (item.ngaysinh ? dayjs(item.ngaysinh).format('DD/MM/YYYY') : '') : ''}</Text>

                    <Text style={{ marginLeft: 20 }}>3.2. Giới tính: Nam</Text>
                    <View style={styles.checkbox}>
                        {!isVN && (item.gioitinH_NAM === 'X' || item.gioitinH_NAM === 'x') && <Text style={styles.checked}>X</Text>}
                    </View>
                    <Text style={{ marginLeft: 10 }}>Nữ</Text>
                    <View style={styles.checkbox}>
                        {!isVN && (item.gioitinH_NU === 'X' || item.gioitinH_NU === 'x') && <Text style={styles.checked}>X</Text>}
                    </View>
                </View>

                <View style={styles.row}>
                    <Text style={styles.subLabel}>3.3. Quốc tịch:</Text>
                    <Text style={styles.value}>{!isVN ? item.quoctich : ''}</Text>
                </View>
                <View style={styles.row}>
                    <Text style={styles.subLabel}>3.4. Số hộ chiếu:</Text>
                    <Text style={[styles.value, { flex: 'none', width: 120 }]}></Text>
                    <Text>Ngày cấp: ...../...../..........</Text>
                    <Text>Nơi cấp: ..............................</Text>
                </View>

                {/* Address Section 3.5 */}
                <View style={styles.row}>
                    <Text style={styles.subLabel}>3.5. Địa chỉ thường trú:</Text>
                </View>
                <View style={styles.row} wrap={false}>
                    <Text style={{ marginLeft: 20 }}>Số nhà, ngách, hẻm, ngõ, đường/phố, tổ/xóm/ấp/thôn:</Text>
                    <Text style={styles.value}></Text>
                </View>
            </View>

            {/* Page Break - Move remaining address fields to page 2 */}
            <View break style={styles.pageBreak}>
                <View style={styles.row}>
                    <Text style={{ marginLeft: 20 }}>Phường/Xã/Thị trấn:</Text>
                    <Text style={styles.value}>{item.xA_TT}</Text>
                </View>
                <View style={styles.row}>
                    <Text style={{ marginLeft: 20 }}>Quận/Huyện/Thị xã/Thành phố thuộc tỉnh:</Text>
                    <Text style={styles.value}>{item.huyeN_TT}</Text>
                </View>
                <View style={styles.row}>
                    <Text style={{ marginLeft: 20 }}>Tỉnh/Thành phố trực thuộc trung ương:</Text>
                    <Text style={styles.value}>{item.tinH_TT}</Text>
                </View>

                {/* Section 3.6 - Current Address */}
                <View style={styles.row}>
                    <Text style={styles.subLabel}>3.6. Địa chỉ hiện tại:</Text>
                </View>
                <View style={styles.row}>
                    <Text style={{ marginLeft: 20 }}>Số nhà, ngách, hẻm, ngõ, đường/phố, tổ/xóm/ấp/thôn:</Text>
                    <Text style={styles.value}></Text>
                </View>
                <View style={styles.row}>
                    <Text style={{ marginLeft: 20 }}>Phường/Xã/Thị trấn:</Text>
                    <Text style={styles.value}></Text>
                </View>
                <View style={styles.row}>
                    <Text style={{ marginLeft: 20 }}>Quận/Huyện/Thị xã/Thành phố thuộc tỉnh:</Text>
                    <Text style={styles.value}></Text>
                </View>
                <View style={styles.row}>
                    <Text style={{ marginLeft: 20 }}>Tỉnh/Thành phố trực thuộc trung ương:</Text>
                    <Text style={styles.value}></Text>
                </View>

                <View style={styles.row}>
                    <Text style={styles.subLabel}>3.7. Điện thoại liên hệ:</Text>
                    <Text style={styles.value}>{!isVN ? item.sdt : ''}</Text>
                </View>
                <View style={styles.row}>
                    <Text style={styles.subLabel}>3.8. Email:</Text>
                    <Text style={styles.value}></Text>
                </View>

                {/* Commitment */}
                <View style={{ marginTop: 10 }}>
                    <Text>Tôi cam đoan những nội dung kê khai là đúng và chịu trách nhiệm trước pháp luật về những nội dung đã khai./.</Text>
                </View>

                {/* Signature */}
                <View style={styles.signatureSection}>
                    <View style={styles.signatureCol}>
                        <Text style={styles.signatureTitle}>NHÂN VIÊN ĐẠI LÝ THUẾ</Text>
                        <Text style={{ fontSize: 10, fontStyle: 'italic' }}>Họ và tên: .........................</Text>
                        <Text style={{ fontSize: 10, fontStyle: 'italic' }}>Chứng chỉ hành nghề số:..........</Text>
                    </View>
                    <View style={styles.signatureCol}>
                        <Text style={{ fontSize: 10, fontStyle: 'italic', marginBottom: 5 }}>......., ngày......tháng......năm......</Text>
                        <Text style={styles.signatureTitle}>NGƯỜI ĐĂNG KÝ THUẾ</Text>
                        <Text style={{ fontSize: 10, fontStyle: 'italic' }}>Ký và ghi rõ họ tên</Text>

                        <View style={styles.signatureSpace} />

                        <Text style={{ fontWeight: 'bold', textTransform: 'uppercase' }}>{item.hoten}</Text>
                    </View>
                </View>

                <View style={{ alignItems: 'center' }}>
                    <Text style={styles.footerIds}>{item.sothe}</Text>
                    <Text style={styles.footerIds}>{item.iD_TONG}</Text>
                </View>
            </View>
        </Page>
    )
}

export const TaxRegistrationReport = ({ data }: Props) => {
    return (
        <Document>
            {data.map((item, index) => (
                <ReportPage key={item.sothe || index} item={item} />
            ))}
        </Document>
    )
}