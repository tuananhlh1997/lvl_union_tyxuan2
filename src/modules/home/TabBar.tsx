import { useTabStore } from './tab-store'
import { X } from 'lucide-react'
import { useNavigate } from 'react-router-dom'

export default function TabBar() {
  const { tabs, activeTabId, removeTab, setActiveTab } = useTabStore()
  const navigate = useNavigate()

  if (tabs.length === 0) return null

  const handleTabClick = (tab: typeof tabs[0]) => {
    setActiveTab(tab.id)
    navigate(tab.path)
  }

  const handleRemoveTab = (tabId: string) => {
    const tabIndex = tabs.findIndex(t => t.id === tabId)
    removeTab(tabId)
    
    const remainingTabs = tabs.filter(t => t.id !== tabId)
    if (remainingTabs.length > 0) {
      let nextTab
      if (tabIndex > 0) {
        nextTab = remainingTabs[tabIndex - 1]
      } else {
        nextTab = remainingTabs[0]
      }
      setActiveTab(nextTab.id)
      navigate(nextTab.path)
    } else {
      navigate('/')
    }
  }

  return (
    <div className="flex items-center gap-1 bg-gray-50 border-b border-gray-200 px-2 py-1 overflow-x-auto">
      {tabs.map((tab) => (
        <div
          key={tab.id}
          className={`flex items-center gap-2 px-3 py-1.5 rounded-t-lg border border-b-0 cursor-pointer transition-colors ${
            activeTabId === tab.id
              ? 'bg-white border-gray-300 text-gray-900'
              : 'bg-gray-100 border-gray-200 text-gray-600 hover:bg-gray-200'
          }`}
          onClick={() => handleTabClick(tab)}
        >
          <span className="text-sm font-medium truncate max-w-xs">{tab.label}</span>
          <button
            onClick={(e) => {
              e.stopPropagation()
              handleRemoveTab(tab.id)
            }}
            className="hover:bg-gray-300 rounded p-0.5 transition-colors"
          >
            <X size={14} />
          </button>
        </div>
      ))}
    </div>
  )
}
