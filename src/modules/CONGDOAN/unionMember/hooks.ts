import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { getUnionMembersApi, getNonMembersApi, getJoinedMembersApi, getUnionMembersByDateApi, createUnionMemberApi, updateUnionMemberApi, deleteUnionMemberApi, exportUnionMembersExcelApi, type UnionMember } from './api'

const mapApiToUnionMember = (item: any): UnionMember => ({
  personName: item.personName || item.person_Name || '',
  departmentCurrent: item.departmentCurrent || item.department_Current || '',
  departmentOldId: item.departmentOldId || item.department_Old_ID || '',
  personId: item.personId || item.person_ID || '',
  decidedNumber: item.decidedNumber || item.decided_Number || '',
  nationName: item.nationName || item.nation_Name || '',
  religionName: item.religionName || item.religion_Name || '',
  genderMale: item.genderMale || item.nam || item.Nam || item.male || item.Male || (item.gender === false || item.gender === 0 || item.gender === '0' ? 'X' : ''),
  genderFemale: item.genderFemale || item.nu || item.Nu || item.female || item.Female || (item.gender === true || item.gender === 1 || item.gender === '1' ? 'X' : ''),
  birthday: item.birthday || '',
  homeAddress: item.homeAddress || item.home_Address || '',
  id: item.id || '',
  cccd: item.cccd || '',
  idDay: item.idDay || item.iD_Day || '',
  provincesName: item.provincesName || item.provinces_Name || '',
  bankNumber: item.bankNumber || item.bank_Number || '',
  mobilephoneNumber: item.mobilephoneNumber || item.mobilephone_Number || '',
  positionName: item.positionName || item.position_Name || '',
  education: item.education || '',
  qualificationName: item.qualificationName || item.qualification_Name || null,
  politicalLevel: item.politicalLevel || item.political_Level || '',
  appointmentDate: item.appointmentDate || item.appoinment_Date || null,
  dateComeIn: item.dateComeIn || item.date_Come_In || '',
  signContractDate: item.signContractDate || item.sign_Contract_Date_ || '',
  contractName: item.contractName || item.contract_Name || '',
  dateJoinUnion: item.dateJoinUnion || item.ngayVaoDoan || null,
  moveTo: item.moveTo || item.chuyenDen || null,
  moveAway: item.moveAway || item.chuyenDi || null,
  isRetired: !!(item.isRetired || item.thoiViec || item.daThoiViec || item.quitJob || item.thoi_Viec),
  retiredDate: item.retiredDate || item.ngayThoiViec || item.dateQuitJob || item.date_Work_End || null,
  reason: item.reason || null,
  unionCard: item.unionCard || item.theDoan || null,
  partyCard: item.partyCard || item.theDang || null,
  dateJoinParty: item.dateJoinParty || item.ngayVaoDang || null,
  placeJoinUnion: item.placeJoinUnion || item.noiVaoDoan || null,
  placeJoinParty: item.placeJoinParty || item.noiVaoDang || null,
  positionUnion: item.positionUnion || item.unionPosition || item.chucVuDoan || null,
  partyPosition: item.partyPosition || item.chucVuDang || null,
  remark: item.remark || null,
  personStatus: String(item.personStatus ?? item.person_Status ?? item.status ?? (!!(item.isRetired || item.thoiViec || item.daThoiViec || item.quitJob || item.thoi_Viec) ? '0' : '1')),
})

export const useUnionMembers = (shouldFetch: boolean, filterType: 'all' | 'non-members' | 'joined-members', searchTrigger: number = 0) => {
  return useQuery({
    queryKey: ['unionMembers', filterType, searchTrigger],
    queryFn: async () => {
      let response
      if (filterType === 'non-members') {
        response = await getNonMembersApi()
      } else if (filterType === 'joined-members') {
        response = await getJoinedMembersApi()
      } else {
        response = await getUnionMembersApi()
      }
      const data = Array.isArray(response.data?.data) ? response.data.data : []
      return data.map(mapApiToUnionMember)
    },
    enabled: shouldFetch,
    refetchOnWindowFocus: false,
    staleTime: 5 * 60 * 1000,
  })
}

export const useCreateUnionMember = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (data: Partial<UnionMember>) => {
      const response = await createUnionMemberApi(data)
      return response.data
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['unionMembers'] })
    },
  })
}

export const useUpdateUnionMember = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (data: Partial<UnionMember> & { personId: string }) => {
      const response = await updateUnionMemberApi(data)
      return response.data
    },
    onSuccess: () => {
      // queryClient.invalidateQueries({ queryKey: ['unionMembers'] })
    },
  })
}

export const useDeleteUnionMember = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: deleteUnionMemberApi,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['unionMembers'] })
    },
  })
}

export const useUnionMembersByDate = (startDate: string, endDate: string, shouldFetch: boolean = true, searchTrigger: number = 0) => {
  return useQuery({
    queryKey: ['unionMembers', 'byDate', startDate, endDate, searchTrigger],
    queryFn: async () => {
      const response = await getUnionMembersByDateApi(startDate, endDate)
      const data = Array.isArray(response.data?.data) ? response.data.data : []
      return data.map(mapApiToUnionMember)
    },
    enabled: !!startDate && !!endDate && shouldFetch,
    refetchOnWindowFocus: false,
    staleTime: 5 * 60 * 1000,
  })
}

export const useExportUnionMembersExcel = () => {
  return useMutation({
    mutationFn: async (data: UnionMember[]) => {
      const response = await exportUnionMembersExcelApi(data)
      const blob = response.data
      const url = window.URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = url
      link.download = `DanhSachDoanVien_${new Date().getTime()}.xlsx`
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
      window.URL.revokeObjectURL(url)
    },
  })
}
