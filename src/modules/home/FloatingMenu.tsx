import { useState } from 'react'
import { MessageCircle, Code2 } from 'lucide-react'
import { useChatStore } from '../chat/chatStore'

interface FloatingMenuProps {
  onOpenDebug: () => void
  isAdmin: boolean
  isChatOpen: boolean
  isDebugOpen: boolean
}

export default function FloatingMenu({ onOpenDebug, isAdmin, isChatOpen, isDebugOpen }: FloatingMenuProps) {
  const [isExpanded, setIsExpanded] = useState(false)
  const { setIsOpen: setChatOpen, unreadCount } = useChatStore()

  const handleChatClick = () => {
    if (isDebugOpen) return
    setChatOpen(true)
    setIsExpanded(false)
  }

  const handleDebugClick = () => {
    if (isChatOpen) return
    onOpenDebug()
    setIsExpanded(false)
  }

  return (
    <div className="fixed bottom-16 right-6 z-50">
      <div className="flex gap-3">
        <button
          onClick={handleChatClick}
          disabled={isDebugOpen}
          className={`relative w-12 h-12 text-white rounded-full shadow-lg flex items-center justify-center transition-all ${isDebugOpen ? 'bg-gray-400 cursor-not-allowed' : 'bg-blue-600 hover:bg-blue-700'
            }`}
          title="Chat"
        >
          <MessageCircle size={20} />
          {unreadCount > 0 && (
            <span className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center">
              {unreadCount > 9 ? '9+' : unreadCount}
            </span>
          )}
        </button>

        {isAdmin && (
          <button
            onClick={handleDebugClick}
            disabled={isChatOpen}
            className={`w-12 h-12 text-white rounded-full shadow-lg flex items-center justify-center transition-all ${isChatOpen ? 'bg-gray-400 cursor-not-allowed' : 'bg-teal-600 hover:bg-teal-700'
              }`}
            title="API Debug"
          >
            <Code2 size={20} />
          </button>
        )}
      </div>
    </div>
  )
}
