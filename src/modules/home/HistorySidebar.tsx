import { FiX, FiClock, FiChevronRight, FiSearch, FiTrash2, FiLayers } from 'react-icons/fi'
import { useHistoryStore } from './history-store'
import { useSplitPanelStore } from './split-panel-store'
import { useNavigate } from 'react-router-dom'
import { clearSessionStorageForPage, clearAllPageSessionStorage } from './clearSessionStorage'
import { useEffect, useState } from 'react'

interface HistorySidebarProps {
  isOpen: boolean
  onClose: () => void
}

export default function HistorySidebar({ isOpen, onClose }: HistorySidebarProps) {
  const { history, togglePin, removeFromHistory, clearUnpinned } = useHistoryStore()
  const { panels, clearAll } = useSplitPanelStore()
  const navigate = useNavigate()
  const [searchTerm, setSearchTerm] = useState('')

  // Keyboard shortcut: Ctrl+K to toggle sidebar
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.ctrlKey && e.key === 'k') {
        e.preventDefault()
        if (isOpen) {
          onClose()
        }
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [isOpen, onClose])

  const sortedHistory = [...history]
    .filter(item => !item.pinned)
    .filter(item => item.label.toLowerCase().includes(searchTerm.toLowerCase()))
    .sort((a, b) => b.timestamp - a.timestamp)
    .slice(0, 10) // Chỉ hiển thị 10 items gần nhất

  const openTabs = panels[0]?.items || []
  const isMaxTabs = openTabs.length >= 5

  const handleHistoryItemClick = (item: any) => {
    const firstPanel = panels[0]
    const pageItem = {
      id: item.id,
      label: item.label,
      path: item.path,
      component: item.component,
    }
    const added = useSplitPanelStore.getState().addItemToPanel(firstPanel.id, pageItem)
    if (added) {
      navigate(item.path)
    }
  }

  const handleCloseAll = () => {
    clearAll()
    clearAllPageSessionStorage()
    clearUnpinned()
    navigate('/')
    onClose()
  }

  if (!isOpen) return null

  return (
    <>
      {/* Backdrop */}
      <div 
        className="fixed inset-0 bg-black/20 backdrop-blur-sm z-40 transition-opacity duration-200"
        onClick={onClose}
      />
      
      {/* Sidebar */}
      <div className="fixed right-0 top-0 bottom-0 w-80 bg-gradient-to-b from-white to-gray-50 shadow-2xl z-50 flex flex-col transform transition-transform duration-300">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-gray-200 bg-white">
          <div className="flex items-center gap-2">
            <div className="p-2 bg-blue-50 rounded-lg">
              <FiLayers className="text-blue-600" size={18} />
            </div>
            <div>
              <h2 className="text-sm font-semibold text-gray-900">Quản lý Tab</h2>
              <p className="text-xs text-gray-500">Ctrl+K để đóng/mở</p>
            </div>
          </div>
          <button 
            onClick={onClose} 
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors group"
            title="Đóng (Ctrl+K)"
          >
            <FiX size={18} className="text-gray-500 group-hover:text-gray-700" />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-4 space-y-6">
          {/* Open Tabs Section */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <h3 className={`text-sm font-semibold flex items-center gap-2 ${
                isMaxTabs ? 'text-red-600' : 'text-gray-700'
              }`}>
                <FiClock size={16} />
                Đang mở
                <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${
                  isMaxTabs 
                    ? 'bg-red-100 text-red-700' 
                    : 'bg-blue-100 text-blue-700'
                }`}>
                  {openTabs.length}/5
                </span>
              </h3>
              
              {openTabs.length > 0 && (
                <button
                  onClick={handleCloseAll}
                  className="flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium text-red-600 hover:bg-red-50 rounded-lg transition-all hover:shadow-sm"
                  title="Đóng tất cả tab"
                >
                  <FiTrash2 size={12} />
                  Đóng tất cả
                </button>
              )}
            </div>
            
            {isMaxTabs && (
              <div className="mb-3 px-3 py-2 bg-red-50 border border-red-200 rounded-lg text-xs text-red-700 flex items-center gap-2">
                <span className="text-base">⚠️</span>
                <span>Đã đạt giới hạn 5 tab. Đóng tab để mở tab mới.</span>
              </div>
            )}
            
            {openTabs.length === 0 ? (
              <div className="text-center py-8 px-4">
                <div className="w-16 h-16 mx-auto mb-3 bg-gray-100 rounded-full flex items-center justify-center">
                  <FiLayers className="text-gray-400" size={24} />
                </div>
                <p className="text-sm text-gray-500">Chưa có tab nào đang mở</p>
                <p className="text-xs text-gray-400 mt-1">Chọn từ lịch sử để mở tab mới</p>
              </div>
            ) : (
              <div className="space-y-1.5">
                {openTabs.map((item) => (
                  <div
                    key={item.id}
                    className={`group flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all duration-200 ${
                      panels[0].activeItemId === item.id 
                        ? 'bg-gradient-to-r from-blue-50 to-blue-100 shadow-sm border border-blue-200' 
                        : 'hover:bg-white hover:shadow-sm border border-transparent hover:border-gray-200'
                    }`}
                  >
                    <button
                      onClick={() => handleHistoryItemClick(item)}
                      className="flex-1 text-left"
                    >
                      <div className={`text-sm font-medium truncate ${
                        panels[0].activeItemId === item.id ? 'text-blue-700' : 'text-gray-700'
                      }`}>
                        {item.label}
                      </div>
                      <div className="text-xs text-gray-500 mt-0.5 truncate">
                        {item.path}
                      </div>
                    </button>
                    <button
                      onClick={() => {
                        useSplitPanelStore.getState().removeItemFromPanel(panels[0].id, item.id)
                        clearSessionStorageForPage(item.id)
                        const historyItem = history.find(h => h.id === item.id)
                        if (historyItem && !historyItem.pinned) {
                          removeFromHistory(item.id)
                        }
                      }}
                      className="opacity-0 group-hover:opacity-100 p-1.5 hover:bg-red-100 rounded-lg transition-all hover:scale-110"
                      title="Đóng tab"
                    >
                      <FiX size={14} className="text-red-600" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* History Section */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-sm font-semibold text-gray-700 flex items-center gap-2">
                <FiClock size={16} />
                Lịch sử gần đây
              </h3>
              <span className="text-xs text-gray-500">
                {sortedHistory.length} mục
              </span>
            </div>

            {/* Search */}
            <div className="relative mb-3">
              <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={14} />
              <input
                type="text"
                placeholder="Tìm kiếm lịch sử..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-9 pr-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
              />
            </div>

            {/* History List */}
            {sortedHistory.length === 0 ? (
              <div className="text-center py-6 px-4">
                <div className="w-12 h-12 mx-auto mb-2 bg-gray-100 rounded-full flex items-center justify-center">
                  <FiSearch className="text-gray-400" size={20} />
                </div>
                <p className="text-sm text-gray-500">
                  {searchTerm ? 'Không tìm thấy kết quả' : 'Chưa có lịch sử'}
                </p>
              </div>
            ) : (
              <div className="space-y-1">
                {sortedHistory.map((item) => {
                  const isOpen = openTabs.some(tab => tab.id === item.id)
                  return (
                    <button
                      key={item.id}
                      onClick={() => !isOpen && handleHistoryItemClick(item)}
                      disabled={isOpen}
                      className={`w-full group flex items-center gap-2.5 px-3 py-2 rounded-lg text-left transition-all duration-200 ${
                        isOpen 
                          ? 'bg-gray-100 cursor-not-allowed opacity-60' 
                          : 'hover:bg-white hover:shadow-sm border border-transparent hover:border-gray-200'
                      }`}
                      title={isOpen ? 'Tab đã mở' : 'Click để mở'}
                    >
                      <div className="flex-1 min-w-0">
                        <div className="text-sm font-medium text-gray-700 truncate">
                          {item.label}
                        </div>
                        <div className="text-xs text-gray-500 mt-0.5">
                          {new Date(item.timestamp).toLocaleString('vi-VN', {
                            day: '2-digit',
                            month: '2-digit',
                            hour: '2-digit',
                            minute: '2-digit'
                          })}
                        </div>
                      </div>
                      {!isOpen && (
                        <FiChevronRight 
                          size={16} 
                          className="text-gray-400 group-hover:text-blue-600 group-hover:translate-x-0.5 transition-all" 
                        />
                      )}
                      {isOpen && (
                        <span className="text-xs font-medium text-blue-600 bg-blue-50 px-2 py-0.5 rounded">
                          Đã mở
                        </span>
                      )}
                    </button>
                  )
                })}
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-gray-200 bg-white">
          <div className="flex items-center justify-between text-xs text-gray-500">
            <span>Nhấn Ctrl+K để đóng</span>
            <span className="font-medium">{openTabs.length} tab đang mở</span>
          </div>
        </div>
      </div>
    </>
  )
}