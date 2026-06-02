import { useLanguage } from '@/shared/i18n/useLanguage'
import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'

export function TitleUpdater() {
  const location = useLocation()
  const { t } = useLanguage()

  useEffect(() => {
    document.title = t.auth.cdPageTitle;
  }, [location.pathname, t])

  return null
}
