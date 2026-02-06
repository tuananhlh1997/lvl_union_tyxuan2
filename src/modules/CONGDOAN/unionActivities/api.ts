import { axiosInstance } from '@/shared/axios'

export interface UnionActivity {
  month_Year: string
  file_Name: string
  file_Content: string | ArrayBuffer | Uint8Array
  remark: string
  create_Date: string
}

export interface UnionFund {
  start_Year: string
  end_Year: string
  file_Name: string
  file_Content: string | ArrayBuffer | Uint8Array
  remark: string
  create_Date: string
}

export const getUnionActivitiesApi = (year?: string) => {
  const url = year ? `/union/statistical/UnionActivities/${year}` : '/union/statistical/UnionActivities'
  return axiosInstance.get<{ success: boolean; message: string; data: UnionActivity[] }>(url)
}

export const getUnionFundApi = (year?: string) => {
  const url = year ? `/union/statistical/UnionActivities/fund/${year}` : '/union/statistical/UnionActivities/fund'
  return axiosInstance.get<{ success: boolean; message: string; data: UnionFund[] }>(url)
}

const convertToBlob = (fileContent: string | ArrayBuffer | Uint8Array): Blob => {
  if (fileContent instanceof Uint8Array) {
    return new Blob([new Uint8Array(fileContent)], { type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' })
  }
  if (fileContent instanceof ArrayBuffer) {
    return new Blob([new Uint8Array(fileContent)], { type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' })
  }
  if (typeof fileContent === 'string') {
    try {
      const binaryString = atob(fileContent)
      const bytes = new Uint8Array(binaryString.length)
      for (let i = 0; i < binaryString.length; i++) {
        bytes[i] = binaryString.charCodeAt(i)
      }
      return new Blob([bytes], { type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' })
    } catch {
      return new Blob([fileContent], { type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' })
    }
  }
  return new Blob([fileContent], { type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' })
}

export const downloadUnionActivityFile = (monthYear: string, fileName: string, fileContent: string | ArrayBuffer | Uint8Array) => {
  try {
    const blob = convertToBlob(fileContent)
    const url = window.URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = fileName || `BaoCao_${monthYear}.docx`
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    window.URL.revokeObjectURL(url)
  } catch (error) {
    console.error('Download error:', error)
    throw error
  }
}

export const getFileBlob = (fileContent: string | ArrayBuffer | Uint8Array): Blob => {
  return convertToBlob(fileContent)
}

export const uploadUnionActivityApi = (data: {
  month_Year: string
  file_Name: string
  file_Content: string
  remark: string
}) => {
  return axiosInstance.post<{ success: boolean; message: string }>('/union/statistical/UnionActivities', data)
}

export const uploadUnionFundApi = (data: {
  start_Year: string
  end_Year: string
  file_Name: string
  file_Content: string
  remark: string
}) => {
  return axiosInstance.post<{ success: boolean; message: string }>('/union/statistical/UnionActivities/fund', data)
}
