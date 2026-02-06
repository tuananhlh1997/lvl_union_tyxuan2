import { useLanguage } from '@/shared/i18n/useLanguage'
import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'

export function TitleUpdater() {
  const location = useLocation()
  const { t } = useLanguage()

  useEffect(() => {
    const isCD = location.pathname.startsWith('/CD')
    document.title = isCD ? t.auth.cdPageTitle : t.auth.hrPageTitle
  }, [location.pathname, t])

  return null
}
