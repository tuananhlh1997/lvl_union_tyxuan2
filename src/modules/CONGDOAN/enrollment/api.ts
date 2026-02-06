import { axiosInstance } from '@/shared/axios'

export interface EnrollmentMember {
    person_Serial_Key: string
    person_Name: string
    department_Current: string
    person_ID: string
    soQD: string
    tenDT: string
    nam: string
    nu: string
    birthday: string
    staying_Address: string
    staying_Address_F: string
    cmnd: string
    cccd: string
    bank_Number: string
    mobilephone_Number: string
    dang: string
    chucvu: string
    chucVuCongDoan: string
    ngayBoNhiem: string | null
    hocVan: string
    chuyenMon: string
    chinhTri: string
    date_Come_In: string
    signed_Contract_Date: string
    loaiHD: string
    ngayVaoDoan: string
    chuyenDen: string
    chuyenDi: string
    daThoiViec: boolean
    date_Work_End: string | null
    theDoan: string
    theDang: string
    ngayVaoDang: string
    lyDoChuaKetNap: string | null
}

export const getNonMembersApi = () =>
    axiosInstance.get<{ success: boolean; message: string; messageVi: string; data: EnrollmentMember[] }>('/union/function/UnionMember/non-members')

export const getJoinedMembersApi = () =>
    axiosInstance.get<{ success: boolean; message: string; messageVi: string; data: EnrollmentMember[] }>('/union/function/UnionMember/joined-members')

// Interface cho việc kết nạp đoàn viên
export interface CreateUnionMemberPayload {
    person_Serial_Key: string
    decided_Number: string
    date_Join_Union: string
    remark: string
    position_Union: string
}

// API kết nạp đoàn viên mới
export const createUnionMemberApi = (payload: CreateUnionMemberPayload) =>
    axiosInstance.post<{ success: boolean; message: string; messageVi: string; data: string }>('/union/function/UnionMember', payload)

// Interface thông tin chi tiết đoàn viên
export interface UnionMemberDetail {
    person_ID: string
    person_Name: string
    department_Current: string
    decided_Number: string
    position_Union: string
    date_Join_Union: string
    date_Come_In: string
    date_Work_End: string
}

// API kiểm tra thông tin đoàn viên
export const getUnionMemberDetailApi = (personSerialKey: string) =>
    axiosInstance.get<{ success: boolean; message: string; messageVi: string; data: UnionMemberDetail }>(`/Common/union-member/${personSerialKey}`)

// Interface cho việc cập nhật đoàn viên (basic)
export interface UpdateUnionMemberPayload {
    person_Serial_Key: string
    decided_Number?: string
    date_Join_Union?: string
    remark?: string
    position_Union?: string
    appoiment_Date?: string
    political_Level?: string
}

// API cập nhật thông tin đoàn viên (basic)
export const updateUnionMemberApi = (payload: UpdateUnionMemberPayload) =>
    axiosInstance.put<{ success: boolean; message: string; messageVi: string; data: string }>('/union/function/UnionMember/basic', payload)

// API xóa đoàn viên
export const deleteUnionMemberApi = (personSerialKey: string) =>
    axiosInstance.delete<{ success: boolean; message: string; messageVi: string }>(`/union/function/UnionMember/${personSerialKey}`)

