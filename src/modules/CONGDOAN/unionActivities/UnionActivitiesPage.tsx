import { useState } from 'react'
import UnionActivitiesTab from './UnionActivitiesTab'
import UnionFundTab from './UnionFundTab'
import { useLanguage } from '@/shared/i18n/useLanguage'
import { Activity, Wallet } from 'lucide-react'

export default function UnionActivitiesPage() {
  const { t } = useLanguage()
  const [activeTab, setActiveTab] = useState<'activities' | 'fund'>('activities')

  return (
    <div className="flex flex-col h-full bg-white relative overflow-hidden">
      <div className="flex-1 flex flex-col min-h-0">
        <div style={{ display: activeTab === 'activities' ? 'flex' : 'none' }} className="flex-1 flex flex-col min-h-0">
          <UnionActivitiesTab activeTab={activeTab} onTabChange={setActiveTab} />
        </div>
        <div style={{ display: activeTab === 'fund' ? 'flex' : 'none' }} className="flex-1 flex flex-col min-h-0">
          <UnionFundTab activeTab={activeTab} onTabChange={setActiveTab} />
        </div>
      </div>
    </div>
  )
}

