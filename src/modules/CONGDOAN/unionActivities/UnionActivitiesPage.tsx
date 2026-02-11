import { useState } from 'react'
import UnionActivitiesTab from './UnionActivitiesTab'
import UnionFundTab from './UnionFundTab'
import { useLanguage } from '@/shared/i18n/useLanguage'

export default function UnionActivitiesPage() {
  const { t } = useLanguage()
  const [activeTab, setActiveTab] = useState<'activities' | 'fund'>('activities')

  return (
    <div className="flex flex-col h-full bg-white relative p-2">
      <div className="relative mb-2 px-0.5">
        <div className="flex gap-4 border-b-2 border-gray-200">
          <button
            onClick={() => setActiveTab('activities')}
            className={`pb-2 px-0.5 text-xs font-semibold transition-all relative ${activeTab === 'activities'
              ? 'text-red-600'
              : 'text-gray-500 hover:text-gray-700'
              }`}
          >
            <span className="flex items-center gap-1.5">
              <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
              {t.union.activities.title}
            </span>
            {activeTab === 'activities' && (
              <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-red-600 rounded-t" />
            )}
          </button>
          <button
            onClick={() => setActiveTab('fund')}
            className={`pb-2 px-0.5 text-xs font-semibold transition-all relative ${activeTab === 'fund'
              ? 'text-red-600'
              : 'text-gray-500 hover:text-gray-700'
              }`}
          >
            <span className="flex items-center gap-1.5">
              <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
              {t.union.activities.fundTitle}
            </span>
            {activeTab === 'fund' && (
              <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-red-600 rounded-t" />
            )}
          </button>
        </div>
      </div>

      <div style={{ display: activeTab === 'activities' ? 'flex' : 'none' }} className="flex-1 flex flex-col">
        <UnionActivitiesTab />
      </div>
      <div style={{ display: activeTab === 'fund' ? 'flex' : 'none' }} className="flex-1 flex flex-col">
        <UnionFundTab />
      </div>
    </div>
  )
}
