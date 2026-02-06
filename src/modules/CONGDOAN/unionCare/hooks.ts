import { useMutation } from '@tanstack/react-query'
import { exportUnionVisitExcelApi, type UnionVisitData } from './api'

export const useExportUnionVisitExcel = () => {
  return useMutation({
    mutationFn: async (data: UnionVisitData[]) => {
      const response = await exportUnionVisitExcelApi(data)
      const blob = response.data
      const url = window.URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = url
      link.download = `ThamHoi_${new Date().getTime()}.xlsx`
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
      window.URL.revokeObjectURL(url)
    },
  })
}
