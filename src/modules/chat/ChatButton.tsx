import { useState, useEffect } from 'react'
import { MessageCircle } from 'lucide-react'
import { useChatStore } from './chatStore'
import { supabase } from './supabase'
import ChatPanel from './ChatPanel'

export default function ChatButton() {
  const { isOpen, setIsOpen, unreadCount, updateOnlineStatus, clearOldMessages, subscribeToMessages } = useChatStore()

  useEffect(() => {
    if (!supabase) return
    
    updateOnlineStatus()
    clearOldMessages()
    
    const interval = setInterval(updateOnlineStatus, 15000)
    const unsubscribe = subscribeToMessages()
    
    return () => {
      clearInterval(interval)
      unsubscribe()
    }
  }, [])

  if (!supabase) return null

  return (
    <>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="fixed bottom-16 right-6 w-12 h-12 bg-blue-600 hover:bg-blue-700 text-white rounded-full shadow-lg flex items-center justify-center transition-all z-50"
      >
        <MessageCircle size={20} />
        {unreadCount > 0 && (
          <span className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center">
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        )}
      </button>
      
      {isOpen && <ChatPanel />}
    </>
  )
}
