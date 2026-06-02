import { useState } from 'react'
import UnionRelationshipTab from './UnionRelationshipTab'
import UnionRelationshipSummaryTab from './UnionRelationshipSummaryTab'
import { useLanguage } from '@/shared/i18n/useLanguage'

export default function UnionRelationshipPage() {
  const { t } = useLanguage()
  const [activeTab, setActiveTab] = useState<'manage' | 'summary'>('manage')

  return (
    <div className="flex flex-col h-full bg-white relative overflow-hidden">
      <div className="flex-1 flex flex-col min-h-0">
        <div style={{ display: activeTab === 'manage' ? 'flex' : 'none' }} className="flex-1 flex flex-col min-h-0">
          <UnionRelationshipTab activeTab={activeTab} onTabChange={setActiveTab} />
        </div>
        <div style={{ display: activeTab === 'summary' ? 'flex' : 'none' }} className="flex-1 flex flex-col min-h-0">
          <UnionRelationshipSummaryTab activeTab={activeTab} onTabChange={setActiveTab} />
        </div>
      </div>
    </div>
  )
}
