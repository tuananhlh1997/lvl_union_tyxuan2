import { useState } from 'react'
import UnionRelationshipTab from './UnionRelationshipTab'
import UnionRelationshipSummaryTab from './UnionRelationshipSummaryTab'
import { useLanguage } from '@/shared/i18n/useLanguage'

export default function UnionRelationshipPage() {
  const { t } = useLanguage()
  const [activeTab, setActiveTab] = useState<'manage' | 'summary'>('manage')

  return (
    <div className="flex flex-col h-full bg-white relative p-2">
      <div className="relative mb-2 px-0.5">
        <div className="flex gap-4 border-b-2 border-gray-200">
          <button
            onClick={() => setActiveTab('manage')}
            className={`pb-2 px-0.5 text-xs font-semibold transition-all relative ${activeTab === 'manage' ? 'text-red-600' : 'text-gray-500 hover:text-gray-700'
              }`}
          >
            <span className="flex items-center gap-1.5">
              <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4" />
              </svg>
              {t.union.relationship.detailTab}
            </span>
            {activeTab === 'manage' && <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-red-600 rounded-t" />}
          </button>
          <button
            onClick={() => setActiveTab('summary')}
            className={`pb-2 px-0.5 text-xs font-semibold transition-all relative ${activeTab === 'summary' ? 'text-red-600' : 'text-gray-500 hover:text-gray-700'
              }`}
          >
            <span className="flex items-center gap-1.5">
              <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
              </svg>
              {t.union.relationship.summaryTab}
            </span>
            {activeTab === 'summary' && <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-red-600 rounded-t" />}
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-hidden">
        {activeTab === 'manage' && <UnionRelationshipTab />}
        {activeTab === 'summary' && <UnionRelationshipSummaryTab />}
      </div>
    </div>
  )
}
