import { useState } from 'react'
import CausesAccidentPage from './CausesAccidentPage'
import FactorInjuryTab from './FactorInjuryTab'

export default function CausesAccidentIndex() {
  const [activeTab, setActiveTab] = useState<'causes' | 'factors'>('causes')

  return (
    <div className="flex flex-col h-full bg-white">
      <div className="border-b border-gray-200">
        <div className="flex gap-1 px-2 pt-2">
          <button
            onClick={() => setActiveTab('causes')}
            className={`px-4 py-2 text-sm font-medium rounded-t-lg transition-colors ${
              activeTab === 'causes'
                ? 'bg-white text-blue-600 border-t border-l border-r border-gray-200'
                : 'bg-gray-50 text-gray-600 hover:text-gray-900'
            }`}
          >
            Nguyên nhân tai nạn
          </button>
          <button
            onClick={() => setActiveTab('factors')}
            className={`px-4 py-2 text-sm font-medium rounded-t-lg transition-colors ${
              activeTab === 'factors'
                ? 'bg-white text-blue-600 border-t border-l border-r border-gray-200'
                : 'bg-gray-50 text-gray-600 hover:text-gray-900'
            }`}
          >
            Yếu tố thiết bị
          </button>
        </div>
      </div>
      
      <div className="flex-1 overflow-hidden p-2">
        {activeTab === 'causes' ? <CausesAccidentPage /> : <FactorInjuryTab />}
      </div>
    </div>
  )
}
