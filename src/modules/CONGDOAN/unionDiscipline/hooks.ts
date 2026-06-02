import { useMutation } from '@tanstack/react-query'
import { exportUnionDisciplineExcelApi, type UnionDisciplineData } from './api'

export const mapApiToUnionDiscipline = (item: any, index: number): UnionDisciplineData => ({
  personId: item.personId || item.person_ID || '',
  personName: item.personName || item.person_Name || '',
  factory: item.factory || '',
  departmentId: item.departmentId || item.department_ID || '',
  departmentOldId: item.departmentOldId || item.department_Old_ID || '',
  disciplineStartDate: item.disciplineStartDate || item.discipline_Start_Date || '',
  disciplineEndDate: item.disciplineEndDate || item.discipline_End_Date || '',
  disciplineName: item.disciplineName || item.discipline_Name || '',
  reasonName: item.reasonName || item.reason_Name || '',
  disciplineContent: item.disciplineContent || item.discipline_Content || '',
  decidedDate: item.decidedDate || item.decided_Date || '',
  decidedNumber: item.decidedNumber || item.decided_Number || '',
  monthDecided: item.monthDecided || item.month_Decided || 0,
  yearDecided: item.yearDecided || item.year_Decided || 0,
  rowId: `${item.personId || item.person_ID || 'no-id'}-${item.discipline_Start_Date || item.disciplineStartDate || 'no-date'}-${index}`,
})

export const useExportUnionDisciplineExcel = () => {
  return useMutation({
    mutationFn: async (data: UnionDisciplineData[]) => {
      const response = await exportUnionDisciplineExcelApi(data)
      const blob = response.data
      const url = window.URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = url
      const timestamp = new Date().toISOString().slice(0, 10)
      link.download = `KyLuat_${timestamp}.xlsx`
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
      window.URL.revokeObjectURL(url)
    },
  })
}
