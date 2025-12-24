import { useState, useEffect } from 'react'
import { translations, type Language } from './translations'

export const useLanguage = () => {
  const [language, setLanguage] = useState<Language>('vi')

  useEffect(() => {
    const saved = localStorage.getItem('language') as Language
    if (saved) {
      setLanguage(saved)
    }
  }, [])

  const changeLanguage = (lang: Language) => {
    setLanguage(lang)
    localStorage.setItem('language', lang)
  }

  return {
    language,
    changeLanguage,
    t: translations[language],
  }
}
