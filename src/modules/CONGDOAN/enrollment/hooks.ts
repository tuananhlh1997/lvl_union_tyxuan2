import { useQuery } from '@tanstack/react-query'
import { getNonMembersApi, getJoinedMembersApi, type EnrollmentMember } from './api'

const mapApiToMember = (item: any): EnrollmentMember => ({
    personId: item.personId || item.person_ID || '',
    personName: item.personName || item.person_Name || '',
    departmentCurrent: item.departmentCurrent || item.department_Current || '',
    departmentOldId: item.departmentOldId || item.department_Old_ID || '',
    decidedNumber: item.decidedNumber || item.soQD || '',
    nationName: item.nationName || item.tenDT || '',
    religionName: item.religionName || '',
    male: item.male || item.nam || '',
    female: item.female || item.nu || '',
    birthday: item.birthday || '',
    homeAddress: item.homeAddress || item.home_Address || '',
    id: item.id || item.cmnd || '',
    cccd: item.cccd || '',
    idDay: item.idDay || item.iD_Day || '',
    provincesName: item.provincesName || item.provinces_Name || '',
    bankNumber: item.bankNumber || item.bank_Number || '',
    mobilephoneNumber: item.mobilephoneNumber || item.mobilephone_Number || '',
    positionName: item.positionName || item.chucvu || '',
    education: item.education || item.hocVan || '',
    qualificationName: item.qualificationName || item.chuyenMon || null,
    politicalLevel: item.politicalLevel || item.chinhTri || null,
    appointmentDate: item.appointmentDate || item.ngayBoNhiem || null,
    dateComeIn: item.dateComeIn || item.date_Come_In || '',
    signContractDate: item.signContractDate || item.signed_Contract_Date || '',
    contractName: item.contractName || item.loaiHD || '',
    dateJoinUnion: item.dateJoinUnion || item.ngayVaoDoan || '',
    moveTo: item.moveTo || item.chuyenDen || null,
    moveAway: item.moveAway || item.chuyenDi || null,
    isRetired: item.isRetired || item.daThoiViec || item.quitJob || false,
    retiredDate: item.retiredDate || item.dateQuitJob || item.date_Work_End || null,
    reason: item.reason || null,
    unionCard: item.unionCard || item.cardUnion || item.theDoan || null,
    partyCard: item.partyCard || item.cardParty || item.theDang || null,
    dateJoinParty: item.dateJoinParty || item.ngayVaoDang || null,
    placeJoinUnion: item.placeJoinUnion || item.noiVaoDoan || null,
    placeJoinParty: item.placeJoinParty || item.noiVaoDang || null,
    positionUnion: item.positionUnion || item.unionPosition || item.chucVuCongDoan || '',
    partyPosition: item.partyPosition || item.positionParty || null,
    remark: item.remark || item.ghi_chu || item.ghiChu || item.reasonNotJoin || item.reasonNotJoined || item.lyDoChuaKetNap || null,
    personSerialKey: item.personSerialKey || item.person_Serial_Key || item.person_ID || '',
    orderPerson: item.orderPerson || '',
})

export const useNonMembers = (searchTrigger: number, enabled: boolean = true) => {
    return useQuery({
        queryKey: ['union-enrollment', 'non-members', searchTrigger],
        queryFn: async () => {
            const response = await getNonMembersApi()
            const data = Array.isArray(response.data?.data) ? response.data.data : []
            return data.map(mapApiToMember)
        },
        enabled,
        refetchOnWindowFocus: false,
        staleTime: 0,
        gcTime: 0,
    })
}

export const useJoinedMembers = (searchTrigger: number, enabled: boolean = true) => {
    return useQuery({
        queryKey: ['union-enrollment', 'joined-members', searchTrigger],
        queryFn: async () => {
            const response = await getJoinedMembersApi()
            const data = Array.isArray(response.data?.data) ? response.data.data : []
            return data.map(mapApiToMember)
        },
        enabled,
        refetchOnWindowFocus: false,
        staleTime: 0,
        gcTime: 0,
    })
}
