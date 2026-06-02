import { axiosInstance } from '@/shared/axios'

export interface EnrollmentMember {
    personId: string
    personName: string
    departmentCurrent: string
    departmentOldId: string
    decidedNumber: string
    nationName: string
    religionName: string
    male: string
    female: string
    birthday: string
    homeAddress: string
    id: string
    cccd: string
    idDay: string
    provincesName: string
    bankNumber: string
    mobilephoneNumber: string
    positionName: string
    education: string
    qualificationName: string | null
    politicalLevel: string | null
    appointmentDate: string | null
    dateComeIn: string
    signContractDate: string
    contractName: string
    dateJoinUnion: string
    moveTo: string | null
    moveAway: string | null
    isRetired: boolean
    retiredDate: string | null
    reason: string | null
    unionCard: string | null
    partyCard: string | null
    dateJoinParty: string | null
    placeJoinUnion: string | null
    placeJoinParty: string | null
    positionUnion: string
    partyPosition: string | null
    remark: string | null
    notJoinedReason?: string | null
    personSerialKey: string
    orderPerson: string
}

export const getNonMembersApi = () =>
    axiosInstance.get<{ success: boolean; message: string; messageVi: string; data: EnrollmentMember[] }>(`/union/function/UnionMember/non-members?t=${Date.now()}`)

export const getJoinedMembersApi = () =>
    axiosInstance.get<{ success: boolean; message: string; messageVi: string; data: EnrollmentMember[] }>(`/union/function/UnionMember/joined-members?t=${Date.now()}`)

// Interface cho việc kết nạp đoàn viên
export interface CreateUnionMemberPayload {
    personSerialKey: string
    decidedNumber: string
    dateJoinUnion: string
    remark: string
    positionUnion: string
}

// API kết nạp đoàn viên mới
export const createUnionMemberApi = (payload: CreateUnionMemberPayload) => {
    // Backend expects camelCase fields
    return axiosInstance.post<{ success: boolean; message: string; messageVi: string; data: string }>('/union/function/UnionMember', payload)
}

// Interface thông tin chi tiết đoàn viên
export interface UnionMemberDetail {
    personId: string
    personName: string
    departmentCurrent: string
    decidedNumber: string
    positionUnion: string
    dateJoinUnion: string
    dateComeIn: string
    dateWorkEnd: string
}

// API kiểm tra thông tin đoàn viên
export const getUnionMemberDetailApi = (personSerialKey: string) =>
    axiosInstance.get<{ success: boolean; message: string; messageVi: string; data: UnionMemberDetail }>(`/Common/union-member/${personSerialKey}`)

// Interface cho chi tiết nhân viên từ HR
export interface PersonDetail {
    personId: string
    personName: string
    departmentCurrent: string
}

// API lấy thông tin nhân sự
export const getPersonDetailApi = (personId: string) =>
    axiosInstance.get<{ success: boolean; message: string; messageVi: string; data: PersonDetail }>(`/Common/person/${personId}`)

// Interface cho việc cập nhật đoàn viên (basic)
export interface UpdateUnionMemberPayload {
    personSerialKey: string
    decidedNumber?: string
    dateJoinUnion?: string
    remark?: string
    positionUnion?: string
    appointmentDate?: string
    politicalLevel?: string
    moveTo?: string
    moveAway?: string
    cardUnion?: string
    placeJoinUnion?: string
    positionParty?: string
    cardParty?: string
    dateJoinParty?: string
    placeJoinParty?: string
}

// API cập nhật thông tin đoàn viên (basic)
export const updateUnionMemberApi = (payload: UpdateUnionMemberPayload) => {
    // Backend expects camelCase fields exactly as in the payload
    return axiosInstance.put<{ success: boolean; message: string; messageVi: string; data: string }>('/union/function/UnionMember', payload)
}

// API xóa đoàn viên
export const deleteUnionMemberApi = (personSerialKey: string) =>
    axiosInstance.delete<{ success: boolean; message: string; messageVi: string }>(`/union/function/UnionMember/${personSerialKey}`)

