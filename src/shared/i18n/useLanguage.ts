import { useState, useEffect } from 'react'
import { translations, type Language } from './translations'

export const useLanguage = () => {
  const [language, setLanguage] = useState<Language>('vi')

  useEffect(() => {
    const saved = localStorage.getItem('language') as Language
    if (saved) {
      setLanguage(saved)
    }

    const handleStorageChange = () => {
      const updated = localStorage.getItem('language') as Language
      if (updated) {
        setLanguage(updated)
      }
    }

    window.addEventListener('storage', handleStorageChange)
    return () => window.removeEventListener('storage', handleStorageChange)
  }, [])

  const changeLanguage = (lang: Language) => {
    setLanguage(lang)
    localStorage.setItem('language', lang)
    window.dispatchEvent(new Event('storage'))
  }

  return {
    language,
    changeLanguage,
    t: translations[language],
  }
}
