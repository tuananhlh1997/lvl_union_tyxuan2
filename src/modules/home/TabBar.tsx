import { useTabStore } from './tab-store'
import { X } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { useState, useCallback, useMemo } from 'react'
import { useLanguage } from '@/shared/i18n/useLanguage'

const SESSION_STORAGE_KEYS: Record<string, string[]> = {
  'DM-LHD': ['contractType_searchText'],
  'DM-HV': ['education_searchText'],
  'DM-CC': ['certificate_searchText'],
  'DM-TDTH': ['computerSkill_searchText'],
  'DM-NN': ['foreignLanguage_searchText'],
  'DM-TDCM': ['qualification_searchText'],
  'DM-TG': ['religion_searchText'],
  'DM-DT': ['nation_searchText'],
  'DM-QG': ['state_searchText'],
  'DM-CVU': ['position_searchText'],
  'DM-CV': ['job_searchText'],
  'DM-QD': ['decided_searchText'],
  'DM-LBB': ['rating_searchText'],
  'DM-BBCV': ['ratingMoney_searchText'],
  'DM-LP': ['vacation_searchText'],
  'DM-TNLD': ['causesAccident_searchText'],
  'HT-ND': ['user_searchTerm'],
  'HT-CT': ['program_searchTerm'],
  'HT-PQ': ['permission_searchTerm'],
  'NS-KLLD-NNKL': ['reasonDiscipline_searchTerm'],
  'NS-KLLD-BTKKL': [
    'personDiscipline_fromDate',
    'personDiscipline_toDate',
    'personDiscipline_searchText',
    'personDiscipline_getAll',
    'statistics_month',
    'statistics_year',
    'statistics_detailed',
    'statistics_type',
    'statistics_factory'
  ],
  'NS-NS-TD': ['recruitment_fromDate', 'recruitment_toDate', 'recruitment_activeTab']
}

const clearTabStorage = (tabId: string) => {
  const keys = SESSION_STORAGE_KEYS[tabId] || [`${tabId}_searchTerm`]
  keys.forEach(key => sessionStorage.removeItem(key))
}

export default function TabBar() {
  const { t } = useLanguage()
  const { tabs, activeTabId, removeTab, setActiveTab } = useTabStore()
  const navigate = useNavigate()
  const [contextMenu, setContextMenu] = useState<{ x: number; y: number; tabId?: string } | null>(null)
  const [draggedTabId, setDraggedTabId] = useState<string | null>(null)
  const [dragOverTabId, setDragOverTabId] = useState<string | null>(null)

  const getTranslation = (key: string) => {
    const keys = key.split('.')
    let value: any = t
    for (const k of keys) {
      value = value?.[k]
    }
    return value || key
  }

  const handleDragStart = useCallback((e: React.DragEvent, tabId: string) => {
    setDraggedTabId(tabId)
    e.dataTransfer.effectAllowed = 'move'
  }, [])

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    e.dataTransfer.dropEffect = 'move'
  }, [])

  const handleDragEnd = useCallback(() => {
    setDraggedTabId(null)
    setDragOverTabId(null)
  }, [])

  const handleDrop = useCallback((e: React.DragEvent, targetTabId: string) => {
    e.preventDefault()
    if (!draggedTabId || draggedTabId === targetTabId) {
      handleDragEnd()
      return
    }

    const draggedIndex = tabs.findIndex(t => t.id === draggedTabId)
    const targetIndex = tabs.findIndex(t => t.id === targetTabId)
    
    const newTabs = [...tabs]
    const [draggedTab] = newTabs.splice(draggedIndex, 1)
    newTabs.splice(targetIndex, 0, draggedTab)
    
    useTabStore.setState({ tabs: newTabs })
    handleDragEnd()
  }, [draggedTabId, tabs, handleDragEnd])

  const handleTabClick = useCallback((tab: typeof tabs[0]) => {
    setActiveTab(tab.id)
    navigate(tab.path)
  }, [setActiveTab, navigate])

  const handleRemoveTab = useCallback((tabId: string) => {
    const tabIndex = tabs.findIndex(t => t.id === tabId)
    clearTabStorage(tabId)
    removeTab(tabId)
    
    const remainingTabs = tabs.filter(t => t.id !== tabId)
    if (remainingTabs.length > 0) {
      const nextTab = tabIndex > 0 ? remainingTabs[tabIndex - 1] : remainingTabs[0]
      setActiveTab(nextTab.id)
      navigate(nextTab.path)
    } else {
      navigate('/')
    }
  }, [tabs, removeTab, setActiveTab, navigate])

  const handleCloseAllTabs = useCallback(() => {
    tabs.forEach(tab => {
      clearTabStorage(tab.id)
      removeTab(tab.id)
    })
    navigate('/')
    setContextMenu(null)
  }, [tabs, removeTab, navigate])

  const handleCloseOtherTabs = useCallback((keepTabId: string) => {
    tabs.forEach(tab => {
      if (tab.id !== keepTabId) {
        clearTabStorage(tab.id)
        removeTab(tab.id)
      }
    })
    setActiveTab(keepTabId)
    const keepTab = tabs.find(t => t.id === keepTabId)
    if (keepTab) navigate(keepTab.path)
    setContextMenu(null)
  }, [tabs, removeTab, setActiveTab, navigate])

  const handleCloseTabsToRight = useCallback((tabId: string) => {
    const tabIndex = tabs.findIndex(t => t.id === tabId)
    tabs.slice(tabIndex + 1).forEach(tab => {
      clearTabStorage(tab.id)
      removeTab(tab.id)
    })
    setContextMenu(null)
  }, [tabs, removeTab])

  const handleContextMenu = useCallback((e: React.MouseEvent, tabId?: string) => {
    e.preventDefault()
    e.stopPropagation()
    setContextMenu({ x: e.clientX, y: e.clientY, tabId })
  }, [])

  const contextMenuOptions = useMemo(() => {
    if (!contextMenu?.tabId) {
      return [{ label: getTranslation('home.closeAllTabs'), action: handleCloseAllTabs, disabled: false }]
    }
    const tabIndex = tabs.findIndex(t => t.id === contextMenu.tabId)
    return [
      { label: getTranslation('home.closeTab'), action: () => handleRemoveTab(contextMenu.tabId!), disabled: false },
      { label: getTranslation('home.closeOtherTabs'), action: () => handleCloseOtherTabs(contextMenu.tabId!), disabled: tabs.length === 1 },
      { label: getTranslation('home.closeTabsToRight'), action: () => handleCloseTabsToRight(contextMenu.tabId!), disabled: tabIndex === tabs.length - 1 },
      { label: getTranslation('home.closeAllTabs'), action: handleCloseAllTabs, disabled: false }
    ]
  }, [contextMenu, tabs, handleRemoveTab, handleCloseOtherTabs, handleCloseTabsToRight, handleCloseAllTabs, getTranslation])

  if (tabs.length === 0) return null

  return (
    <>
      <div 
        className="flex items-center gap-1 border-b px-2 py-0.5 overflow-x-auto bg-gradient-to-r from-blue-50 to-indigo-50 border-blue-200"
      >
        <div className="flex items-center gap-1 flex-1 overflow-x-auto">
          {tabs.map((tab) => (
            <div
              key={tab.id}
              draggable
              onDragStart={(e) => handleDragStart(e, tab.id)}
              onDragOver={handleDragOver}
              onDragEnter={() => setDragOverTabId(tab.id)}
              onDragLeave={() => setDragOverTabId(null)}
              onDrop={(e) => handleDrop(e, tab.id)}
              onDragEnd={handleDragEnd}
              className={`flex items-center gap-1.5 px-2.5 py-1 rounded-t-lg border border-b-0 cursor-move transition-all duration-200 shadow-sm ${
                draggedTabId === tab.id ? 'opacity-50 scale-95' : ''
              } ${
                dragOverTabId === tab.id ? 'bg-blue-100 border-blue-300' : ''
              } ${
                activeTabId === tab.id
                  ? 'bg-white border-blue-300 text-blue-700 font-semibold shadow-md'
                  : 'bg-white/80 border-gray-300 text-gray-600 hover:bg-white hover:border-blue-200 hover:shadow'
              }`}
              onClick={() => handleTabClick(tab)}
              onContextMenu={(e) => {
                e.preventDefault()
                e.stopPropagation()
                handleContextMenu(e, tab.id)
              }}
            >
              <span className="text-xs font-medium truncate max-w-xs">{tab.label}</span>
              <button
                onClick={(e) => {
                  e.stopPropagation()
                  handleRemoveTab(tab.id)
                }}
                className="rounded-full p-0.5 transition-all hover:bg-red-100 hover:text-red-600"
              >
                <X size={13} />
              </button>
            </div>
          ))}
        </div>
      </div>

      {contextMenu && (
        <>
          <div 
            className="fixed inset-0 z-[9998]" 
            onClick={() => setContextMenu(null)}
          />
          <div 
            className="fixed z-[9999] rounded-lg shadow-xl border bg-white border-gray-300 py-1 min-w-[180px]"
            style={{
              left: `${contextMenu.x}px`,
              top: `${contextMenu.y}px`,
            }}
          >
            {contextMenuOptions.map((option, index) => (
              <button
                key={index}
                onClick={option.action}
                disabled={option.disabled}
                className="w-full px-3 py-2 text-xs text-left transition-colors text-gray-700 hover:bg-blue-50 hover:text-blue-700 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:bg-white disabled:hover:text-gray-700"
              >
                {option.label}
              </button>
            ))}
          </div>
        </>
      )}
    </>
  )
}
