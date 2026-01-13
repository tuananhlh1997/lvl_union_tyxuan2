import { useState } from 'react'

export function useSessionStorage(
  key: string, 
  initialValue: string,
  persisted: boolean = false
): [string, (value: string) => void] {
  const [storedValue, setStoredValue] = useState<string>(() => {
    try {
      const item = sessionStorage.getItem(key)
      return item || initialValue
    } catch {
      return initialValue
    }
  })

  const setValue = (value: string) => {
    try {
      setStoredValue(value)
      sessionStorage.setItem(key, value)
    } catch {
      console.error(`Error setting sessionStorage key "${key}":`, value)
    }
  }

  return [storedValue, setValue]
}
