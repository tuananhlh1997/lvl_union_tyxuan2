import { useEffect, useState } from 'react'
import { axiosInstance } from '@/shared/axios'

let timeOffset = 0

export const useServerTime = () => {
  const [serverTime, setServerTime] = useState<Date | null>(null)

  useEffect(() => {
    const fetchServerTime = async () => {
      try {
        const response = await axiosInstance.get<{ success: boolean; data: string }>('/Common/server-time')
        if (response.data.success && response.data.data) {
          const serverDate = new Date(response.data.data)
          const clientDate = new Date()
          timeOffset = serverDate.getTime() - clientDate.getTime()
          setServerTime(serverDate)
        }
      } catch (err) {
        console.error('Failed to fetch server time:', err)
      }
    }

    fetchServerTime()
  }, [])

  const getCurrentTime = () => {
    return new Date(new Date().getTime() + timeOffset)
  }

  return { serverTime, getCurrentTime }
}
