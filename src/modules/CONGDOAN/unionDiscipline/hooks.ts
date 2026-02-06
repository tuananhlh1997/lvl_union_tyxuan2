import { useMutation } from '@tanstack/react-query'
import { exportUnionDisciplineExcelApi, type UnionDisciplineData } from './api'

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
