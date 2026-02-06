import { useSplitPanelStore } from './split-panel-store'
import { useNavigate } from 'react-router-dom'
import { useEffect } from 'react'
import React from 'react'
import { componentMap } from './componentMap'
import { useHistoryStore } from './history-store'
import { clearSessionStorageForPage } from './clearSessionStorage'

interface SplitPanelProps {
  children?: React.ReactNode
}

export default function SplitPanel({ children }: SplitPanelProps) {
  const { panels, removeItemFromPanel, setActiveItem, clearAll } = useSplitPanelStore()
  const { history, clearUnpinned, removeFromHistory } = useHistoryStore()
  const navigate = useNavigate()

  // Keyboard shortcut: Alt+ArrowLeft / Alt+ArrowRight to switch tabs
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.altKey && (e.key === 'ArrowLeft' || e.key === 'ArrowRight')) {
        e.preventDefault()
        const firstPanel = panels[0]
        if (!firstPanel || firstPanel.items.length === 0) return

        const currentIndex = firstPanel.items.findIndex(item => item.id === firstPanel.activeItemId)
        if (currentIndex === -1) return

        const nextIndex = e.key === 'ArrowLeft'
          ? (currentIndex - 1 + firstPanel.items.length) % firstPanel.items.length
          : (currentIndex + 1) % firstPanel.items.length
        
        const nextItem = firstPanel.items[nextIndex]
        setActiveItem(firstPanel.id, nextItem.id)
        navigate(nextItem.path)
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [panels, setActiveItem, navigate])

  const handleRemoveItem = (panelId: string, itemId: string) => {
    removeItemFromPanel(panelId, itemId)
    clearSessionStorageForPage(itemId)
    const historyItem = history.find(h => h.id === itemId)
    if (historyItem && !historyItem.pinned) {
      removeFromHistory(itemId)
    }
  }

  const activePanels = panels.filter(p => p.items.length > 0)
  
  // Navigate to home when all tabs are closed
  useEffect(() => {
    if (activePanels.length === 0) {
      clearUnpinned()
      navigate('/')
    }
  }, [activePanels.length, clearUnpinned, navigate])

  if (activePanels.length === 0) {
    return <div className="h-full">{children}</div>
  }

  return (
    <div className="h-full flex flex-col bg-gray-50">
      {activePanels.map((panel) => (
        <div key={panel.id} className="flex-1 flex flex-col h-full">
          {/* Panel Content */}
          <div className="flex-1 overflow-hidden relative bg-white">
            {panel.items.map(item => {
              const Component = componentMap[item.component]
              const isActive = panel.activeItemId === item.id
              
              return (
                <div
                  key={item.id}
                  className="absolute inset-0 overflow-auto"
                  style={{ display: isActive ? 'block' : 'none' }}
                >
                  {Component ? (
                    <Component />
                  ) : (
                    <div className="flex items-center justify-center h-full">
                      <div className="text-center">
                        <div className="text-6xl mb-4">🔍</div>
                        <p className="text-lg font-semibold text-gray-700 mb-2">Component không tìm thấy</p>
                        <p className="text-sm text-gray-500">Component "{item.component}" chưa được đăng ký</p>
                      </div>
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        </div>
      ))}
    </div>
  )
}
