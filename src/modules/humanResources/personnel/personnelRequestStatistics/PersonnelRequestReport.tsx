import { Document, Page, Text, View, StyleSheet, Font, Image } from '@react-pdf/renderer'
import { useState, useEffect } from 'react'
import type { StatReqAddPersonnelItem } from './api'
import dayjs from 'dayjs'

// Register fonts
Font.register({
    family: 'Times',
    fonts: [
        { src: '/src/assets/fonts/times.ttf', fontWeight: 'normal' },
        { src: '/src/assets/fonts/timesbd.ttf', fontWeight: 'bold' },
        { src: '/src/assets/fonts/timesi.ttf', fontWeight: 'normal', fontStyle: 'italic' },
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
        padding: 20,
        paddingTop: 10,
        paddingBottom: 10,
    },
    formContainer: {
        marginBottom: 10,
        paddingBottom: 10,
        borderBottomWidth: 1,
        borderBottomStyle: 'dashed',
        borderBottomColor: '#ccc',
        height: '50%',
        justifyContent: 'space-between'
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: 5,
    },
    companyName: {
        fontSize: 12,
        fontWeight: 'bold',
    },
    chineseText: {
        fontFamily: 'Kaiu',
        fontStyle: 'normal',
        fontWeight: 'normal',
    },
    isoNumber: {
        fontSize: 11,
        textAlign: 'right',
    },
    titleContainer: {
        alignItems: 'center',
        marginBottom: 5,
    },
    title: {
        fontSize: 16,
        fontWeight: 'bold',
        marginBottom: 2,
        textAlign: 'center',
    },
    subTitle: {
        fontSize: 14,
        fontWeight: 'bold',
        fontFamily: 'Kaiu',
        textAlign: 'center',
    },
    infoContainer: {
        marginBottom: 5,
        paddingLeft: 20,
    },
    infoRow: {
        flexDirection: 'row',
        marginBottom: 2,
    },
    infoLabel: {
        width: 100,
        fontWeight: 'bold',
    },
    infoValue: {
        flex: 1,
        fontWeight: 'bold',
    },
    table: {
        width: '100%',
        borderTop: '1px solid #000',
        borderLeft: '1px solid #000',
        marginBottom: 5,
    },
    tableRow: {
        flexDirection: 'row',
    },
    tableHeaderRow: {
        flexDirection: 'row',
        backgroundColor: '#ffffff',
    },
    tableCell: {
        borderRight: '1px solid #000',
        borderBottom: '1px solid #000',
        padding: 2,
        textAlign: 'center',
        justifyContent: 'center',
    },
    tableHeaderCell: {
        fontWeight: 'bold',
        fontSize: 10,
    },
    footerDate: {
        textAlign: 'right',
        marginTop: 2,
        marginBottom: 2,
        fontStyle: 'italic',
    },
    signatureSection: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginTop: 5,
        borderTop: '1px solid #000',
        borderLeft: '1px solid #000',
        borderRight: '1px solid #000',
    },
    signatureGrid: {
        borderTop: '1px solid #000',
        borderLeft: '1px solid #000',
        flexDirection: 'row',
    },
    signatureBox: {
        flex: 1,
        borderRight: '1px solid #000',
        borderBottom: '1px solid #000',
        minHeight: 80,
        alignItems: 'center',
        paddingTop: 5,
    },
    signatureHeader: {
        fontWeight: 'bold',
        fontSize: 10,
        textAlign: 'center',
        marginBottom: 2,
    },
    signatureName: {
        marginTop: 'auto',
        marginBottom: 2,
        fontSize: 9,
        fontWeight: 'bold',
        textAlign: 'center',
    },
    footerCode: {
        textAlign: 'right',
        fontSize: 11,
        fontWeight: 'bold',
        marginTop: 2,
    },
})

interface Props {
    data: StatReqAddPersonnelItem[]
}

interface RequestFormProps {
    item: StatReqAddPersonnelItem
    validSignatures: Record<string, boolean>
}

const RequestForm = ({ item, validSignatures }: RequestFormProps) => (
    <View style={{ flex: 1, paddingBottom: 10 }}>
        {/* Header */}
        <View style={styles.header}>
            <View style={{ borderBottomWidth: 1, borderBottomColor: '#000000', paddingBottom: 2, alignItems: 'center' }}>
                <Text style={styles.companyName}>CÔNG TY TNHH TỶ XUÂN</Text>
                <Text style={[styles.companyName, styles.chineseText]}>億春責任有限公司</Text>
            </View>
            <View>
                <Text style={styles.isoNumber}>Số <Text style={styles.chineseText}>号</Text>: <Text style={{ fontWeight: 'bold' }}>{item.so}</Text></Text>
            </View>
        </View>

        {/* Title */}
        <View style={styles.titleContainer}>
            <Text style={styles.title}>ĐỀ NGHỊ BỔ SUNG NHÂN SỰ - KHU B</Text>
            <Text style={styles.subTitle}>B廠區 -人員增補申請單</Text>
        </View>

        {/* Info */}
        <View style={styles.infoContainer}>
            <View style={styles.infoRow}>
                <Text style={styles.infoLabel}>Nơi gửi <Text style={styles.chineseText}>寫單者</Text>:</Text>
                <Text style={styles.infoValue}>{item.donvidenghi}</Text>
            </View>
            <View style={styles.infoRow}>
                <Text style={styles.infoLabel}>Nơi nhận <Text style={styles.chineseText}>敬呈</Text>:</Text>
                <Text style={styles.infoValue}>{item.donvinhan}</Text>
            </View>
        </View>

        {/* Table */}
        <View style={styles.table}>
            <View style={styles.tableHeaderRow}>
                <View style={[styles.tableCell, { width: '15%' }]}>
                    <Text style={styles.tableHeaderCell}>Số người biên chế</Text>
                    <Text style={[styles.chineseText, { fontSize: 10 }]}>編制人數</Text>
                </View>
                <View style={[styles.tableCell, { width: '15%' }]}>
                    <Text style={styles.tableHeaderCell}>Số người thực tế</Text>
                    <Text style={[styles.chineseText, { fontSize: 10 }]}>實際人數</Text>
                </View>
                <View style={[styles.tableCell, { width: '15%' }]}>
                    <Text style={styles.tableHeaderCell}>Số người đề nghị</Text>
                    <Text style={[styles.chineseText, { fontSize: 10 }]}>申請人數</Text>
                </View>
                <View style={[styles.tableCell, { width: '15%' }]}>
                    <Text style={styles.tableHeaderCell}>Trình độ VH</Text>
                    <Text style={[styles.chineseText, { fontSize: 10 }]}>文化程度</Text>
                </View>
                <View style={[styles.tableCell, { width: '15%' }]}>
                    <Text style={styles.tableHeaderCell}>Thời gian</Text>
                    <Text style={[styles.chineseText, { fontSize: 10 }]}>時間</Text>
                </View>
                <View style={[styles.tableCell, { width: '25%' }]}>
                    <Text style={styles.tableHeaderCell}>Ghi chú</Text>
                    <Text style={[styles.chineseText, { fontSize: 10 }]}>備註</Text>
                </View>
            </View>

            {/* Table Content */}
            <View style={styles.tableRow}>
                <View style={[styles.tableCell, { width: '15%' }]}>
                    <Text>{(item.naM_BIENCHE || 0) + (item.nU_BIENCHE || 0)}</Text>
                </View>
                <View style={[styles.tableCell, { width: '15%' }]}>
                    <Text>{(item.naM_THUCTE || 0) + (item.nU_THUCTE || 0)}</Text>
                </View>
                <View style={[styles.tableCell, { width: '15%' }]}>
                    <Text>{item.songuoidenghi}</Text>
                </View>
                <View style={[styles.tableCell, { width: '15%' }]}>
                    <Text>{item.trinhdovanhoa}</Text>
                </View>
                <View style={[styles.tableCell, { width: '15%' }]}>
                    <Text>{item.thoigian ? dayjs(item.thoigian).format('DD/MM/YYYY') : ''}</Text>
                </View>
                <View style={[styles.tableCell, { width: '25%', textAlign: 'left', paddingLeft: 5 }]}>
                    <Text>{item.ghichu}</Text>
                </View>
            </View>
        </View>

        {/* Date */}
        <Text style={styles.footerDate}>
            Ngày <Text style={styles.chineseText}>日</Text> {item.ngaytao ? dayjs(item.ngaytao).format('DD') : '...'} tháng <Text style={styles.chineseText}>月</Text> {item.ngaytao ? dayjs(item.ngaytao).format('MM') : '...'} năm <Text style={styles.chineseText}>年</Text> {item.ngaytao ? dayjs(item.ngaytao).format('YYYY') : '...'}
        </Text>

        {/* Signatures */}
        <View style={styles.signatureGrid}>
            <View style={styles.signatureBox}>
                <Text style={styles.signatureHeader}>Ban Giám Đốc</Text>
                <Text style={[styles.signatureHeader, styles.chineseText]}>公司主管部</Text>
                {Number(item.chukY_BGD) === 1 && item.teN_BGD ? (
                    <Text style={{ fontFamily: 'Times', fontStyle: 'italic', fontSize: 10, marginTop: 10 }}>Đã Ký</Text>
                ) : null}
                <Text style={[styles.signatureName, { fontSize: 9 }]}>{item.teN_BGD}</Text>
            </View>
            <View style={styles.signatureBox}>
                <Text style={styles.signatureHeader}>Chủ quản cao nhất XV</Text>
                <Text style={[styles.signatureHeader, styles.chineseText]}>廠務最高主管</Text>
                <View style={{ flexDirection: 'row', justifyContent: 'space-evenly', alignItems: 'center', width: '100%' }}>
                    {validSignatures[item.chukY_CHUQUANCAONHATXV || ''] ? (
                        <Image
                            src={`/HRIS_PersonPhoto/Signature/${item.chukY_CHUQUANCAONHATXV}.png`}
                            style={{ width: 65, height: 40, objectFit: 'contain' }}
                        />
                    ) : null}
                    {validSignatures[item.chukY_CHUQUANCAONHATXV1 || ''] ? (
                        <Image
                            src={`/HRIS_PersonPhoto/Signature/${item.chukY_CHUQUANCAONHATXV1}.png`}
                            style={{ width: 65, height: 40, objectFit: 'contain' }}
                        />
                    ) : null}
                </View>
            </View>
            <View style={styles.signatureBox}>
                <Text style={styles.signatureHeader}>Nhân sự</Text>
                <Text style={[styles.signatureHeader, styles.chineseText]}>人事</Text>
                {validSignatures[item.chukY_NHANSU || ''] ? (
                    <Image
                        src={`/HRIS_PersonPhoto/Signature/${item.chukY_NHANSU}.png`}
                        style={{ width: 65, height: 40, marginTop: 10, objectFit: 'contain' }}
                    />
                ) : null}
            </View>
            <View style={styles.signatureBox}>
                <Text style={styles.signatureHeader}>Chủ quản bộ phận</Text>
                <Text style={[styles.signatureHeader, styles.chineseText]}>部門主管</Text>
                {validSignatures[item.chukY_CHUQUANBOPHAN || ''] ? (
                    <Image
                        src={`/HRIS_PersonPhoto/Signature/${item.chukY_CHUQUANBOPHAN}.png`}
                        style={{ width: 65, height: 40, marginTop: 10, objectFit: 'contain' }}
                    />
                ) : null}
            </View>
            <View style={styles.signatureBox}>
                <Text style={styles.signatureHeader}>Người đề nghị</Text>
                <Text style={[styles.signatureHeader, styles.chineseText]}>申請人</Text>
                <Text style={[styles.signatureName, { fontSize: 9 }]}>{item.teN_DENGHI}</Text>
            </View>
        </View>

        <Text style={styles.footerCode}>B-NS-005D</Text>
    </View >
)

// Global cache to persist check results across component mounts (dialog open/close)
const globalSignatureCache: Record<string, boolean> = {}

export const PersonnelRequestReport = ({ data }: Props) => {
    const [validSignatures, setValidSignatures] = useState<Record<string, boolean>>({ ...globalSignatureCache })

    useEffect(() => {
        const checkImages = async () => {
            const idsToCheck = new Set<string>()
            data.forEach(d => {
                if (d.chukY_CHUQUANCAONHATXV) idsToCheck.add(d.chukY_CHUQUANCAONHATXV)
                if (d.chukY_CHUQUANCAONHATXV1) idsToCheck.add(d.chukY_CHUQUANCAONHATXV1)
                if (d.chukY_NHANSU) idsToCheck.add(d.chukY_NHANSU)
                if (d.chukY_CHUQUANBOPHAN) idsToCheck.add(d.chukY_CHUQUANBOPHAN)
            })

            const newChecks: Record<string, boolean> = {}
            const promises: Promise<void>[] = []
            let hasNewUpdates = false

            for (const id of idsToCheck) {
                if (globalSignatureCache[id] !== undefined) {
                    // Already checked, no need to do anything if already in state
                } else {
                    const p = new Promise<boolean>((resolve) => {
                        const img = new window.Image()
                        img.src = `/HRIS_PersonPhoto/Signature/${id}.png`
                        img.onload = () => resolve(true)
                        img.onerror = () => resolve(false)
                    }).then(result => {
                        globalSignatureCache[id] = result
                        newChecks[id] = result
                    })
                    promises.push(p)
                    hasNewUpdates = true
                }
            }

            if (promises.length > 0) {
                await Promise.all(promises)
                // Update state with new results
                setValidSignatures(prev => ({ ...prev, ...newChecks }))
            } else if (hasNewUpdates) {
                // Should not happen with logic above, but for safety
                setValidSignatures(prev => ({ ...prev, ...newChecks }))
            } else {
                // Ensure state is up to date with global cache (in case of mounting with existing cache)
                setValidSignatures(prev => {
                    const missing = idsToCheck.size > 0 && Array.from(idsToCheck).some(id => prev[id] === undefined);
                    if (missing) return { ...prev, ...globalSignatureCache };
                    return prev;
                })
            }
        }

        checkImages()
    }, [data])

    const chunkedData = []
    for (let i = 0; i < data.length; i += 2) {
        chunkedData.push(data.slice(i, i + 2))
    }

    return (
        <Document>
            {chunkedData.map((chunk, index) => (
                <Page key={index} size="A4" orientation="portrait" style={styles.page}>
                    {chunk.map((item, idx) => (
                        <View key={idx} style={{
                            height: '50%',
                            borderBottomWidth: idx === 0 && chunk.length > 1 ? 1 : 0,
                            borderBottomColor: '#000',
                            borderBottomStyle: 'dashed',
                            paddingBottom: idx === 0 && chunk.length > 1 ? 20 : 0,
                            paddingTop: idx === 1 ? 20 : 0
                        }}>
                            <RequestForm
                                item={item}
                                validSignatures={validSignatures}
                            />
                        </View>
                    ))}
                </Page>
            ))}
        </Document>
    )
}
