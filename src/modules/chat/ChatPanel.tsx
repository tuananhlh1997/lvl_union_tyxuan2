import { useState, useEffect, useRef } from 'react'
import { X, Send } from 'lucide-react'
import { useChatStore } from './chatStore'
import { useAuthStore } from '../auth/authStore'

import logoImage from '@/assets/images/lvllogo.png'

export default function ChatPanel() {
  const { setIsOpen, selectedUserId, setSelectedUser, onlineUsers, messages, sendMessage, loadMessages, loadMoreMessages, loadOnlineUsers, userUnreadCount, clearUserUnread, hasMoreMessages } = useChatStore()
  const user = useAuthStore((s) => s.user)
  const [message, setMessage] = useState('')
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const messagesContainerRef = useRef<HTMLDivElement>(null)
  const textareaRef = useRef<HTMLTextAreaElement>(null)
  const [isLoadingMore, setIsLoadingMore] = useState(false)
  const [newMessageNotif, setNewMessageNotif] = useState(false)
  const prevMessagesLengthRef = useRef(0)
  const isInitialLoadRef = useRef(false)

  useEffect(() => {
    loadOnlineUsers()
    const interval = setInterval(loadOnlineUsers, 5000)
    return () => clearInterval(interval)
  }, [])

  useEffect(() => {
    if (selectedUserId) {
      isInitialLoadRef.current = true
      loadMessages(selectedUserId)
      clearUserUnread(selectedUserId)
    }
  }, [selectedUserId])

  useEffect(() => {
    const container = messagesContainerRef.current
    if (!container) return

    if (isInitialLoadRef.current) {
      setTimeout(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'auto', block: 'end' })
        isInitialLoadRef.current = false
        prevMessagesLengthRef.current = messages.length
      }, 50)
      return
    }

    const isAtBottom = container.scrollHeight - container.scrollTop - container.clientHeight < 100
    
    if (isAtBottom || messages.length > prevMessagesLengthRef.current) {
      const lastMessage = messages[messages.length - 1]
      const isMyMessage = lastMessage?.sender_id === user?.user_ID
      
      if (isAtBottom || isMyMessage) {
        setTimeout(() => {
          messagesEndRef.current?.scrollIntoView({ behavior: 'auto', block: 'end' })
        }, 10)
        setNewMessageNotif(false)
      } else {
        setNewMessageNotif(true)
      }
    }
    
    prevMessagesLengthRef.current = messages.length
  }, [messages, user?.user_ID])

  const handleScroll = async (e: React.UIEvent<HTMLDivElement>) => {
    const target = e.currentTarget
    
    const isAtBottom = target.scrollHeight - target.scrollTop - target.clientHeight < 50
    if (isAtBottom) {
      setNewMessageNotif(false)
    }
    
    if (target.scrollTop === 0 && hasMoreMessages && !isLoadingMore && selectedUserId) {
      setIsLoadingMore(true)
      const prevHeight = target.scrollHeight
      await loadMoreMessages(selectedUserId)
      setTimeout(() => {
        target.scrollTop = target.scrollHeight - prevHeight
        setIsLoadingMore(false)
      }, 100)
    }
  }

  const handleSend = async () => {
    if (!message.trim() || !selectedUserId) return
    await sendMessage(selectedUserId, message)
    setMessage('')
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto'
    }
  }

  const handleMessageChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setMessage(e.target.value)
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto'
      textareaRef.current.style.height = Math.min(textareaRef.current.scrollHeight, 96) + 'px'
    }
  }

  const selectedUser = onlineUsers.find(u => u.user_id === selectedUserId)

  return (
    <div className="fixed bottom-24 right-6 w-[480px] h-[500px] bg-white rounded-lg shadow-2xl flex flex-col z-50 border border-gray-200 overflow-hidden">
      <div className="flex items-center justify-between p-3 border-b bg-blue-600 text-white rounded-t-lg">
        <div className="flex items-center gap-2">
          <img src={logoImage} alt="LVL" className="h-6 w-auto" />
          <h3 className="font-semibold text-sm">Chat</h3>
        </div>
        <button onClick={() => setIsOpen(false)} className="hover:bg-blue-700 p-1 rounded">
          <X size={18} />
        </button>
      </div>

      <div className="flex flex-1 overflow-hidden min-h-0">
        <div className="w-40 border-r overflow-y-auto flex-shrink-0">
          <div className="p-1.5 space-y-0.5">
            {onlineUsers.map((u) => (
              <button
                key={u.user_id}
                onClick={() => setSelectedUser(u.user_id)}
                className={`relative w-full text-left px-2 py-1.5 rounded text-[11px] truncate transition-colors ${
                  selectedUserId === u.user_id ? 'bg-blue-100 text-blue-600 font-medium' : 'hover:bg-gray-100'
                }`}
              >
                <div className="flex items-center gap-1.5">
                  <div className="w-1.5 h-1.5 bg-green-500 rounded-full flex-shrink-0"></div>
                  <span className="truncate flex-1">{u.user_name}</span>
                  {userUnreadCount[u.user_id] > 0 && (
                    <span className="bg-red-500 text-white text-[9px] font-bold rounded-full w-4 h-4 flex items-center justify-center flex-shrink-0">
                      {userUnreadCount[u.user_id] > 9 ? '9+' : userUnreadCount[u.user_id]}
                    </span>
                  )}
                </div>
              </button>
            ))}
            {onlineUsers.length === 0 && (
              <p className="text-[10px] text-gray-400 p-2">Không có user online</p>
            )}
          </div>
        </div>

        <div className="flex-1 flex flex-col min-h-0 overflow-hidden">
          {selectedUser ? (
            <>
              <div className="p-2 border-b bg-gray-50 relative flex-shrink-0">
                <p className="text-sm font-semibold">{selectedUser.user_name}</p>
                {newMessageNotif && (
                  <button
                    onClick={() => {
                      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
                      setNewMessageNotif(false)
                    }}
                    className="absolute right-2 top-1/2 -translate-y-1/2 px-2 py-1 bg-blue-600 text-white text-[10px] rounded-full hover:bg-blue-700 transition-colors"
                  >
                    Tin nhắn mới ↓
                  </button>
                )}
              </div>
              
              <div ref={messagesContainerRef} onScroll={handleScroll} className="flex-1 overflow-y-auto p-3 space-y-2 pb-4 min-h-0">
                {isLoadingMore && (
                  <div className="text-center py-2">
                    <span className="text-xs text-gray-400">Đang tải...</span>
                  </div>
                )}
                {!hasMoreMessages && messages.length > 0 && (
                  <div className="text-center py-2">
                    <span className="text-xs text-gray-400">Đã hết tin nhắn</span>
                  </div>
                )}
                {messages.map((msg) => (
                  <div
                    key={msg.id}
                    className={`flex ${msg.sender_id === user?.user_ID ? 'justify-end' : 'justify-start'}`}
                  >
                    <div
                      className={`max-w-[70%] px-3 py-2 rounded-lg text-sm ${
                        msg.sender_id === user?.user_ID
                          ? 'bg-blue-600 text-white'
                          : 'bg-gray-200 text-gray-900'
                      }`}
                    >
                      <p className="break-words">{msg.message}</p>
                      <p className="text-[10px] mt-1 opacity-70">
                        {new Date(msg.created_at).toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' })}
                      </p>
                    </div>
                  </div>
                ))}
                <div ref={messagesEndRef} className="h-4" />
              </div>

              <div className="p-3 border-t flex gap-2 items-end flex-shrink-0 bg-white">
                <textarea
                  ref={textareaRef}
                  value={message}
                  onChange={handleMessageChange}
                  onKeyPress={(e) => {
                    if (e.key === 'Enter' && !e.shiftKey) {
                      e.preventDefault()
                      handleSend()
                    }
                  }}
                  placeholder="Nhập tin nhắn..."
                  rows={1}
                  style={{ minHeight: '40px', maxHeight: '96px' }}
                  className="flex-1 px-3 py-2 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none overflow-y-auto"
                />
                <button
                  onClick={handleSend}
                  className="px-3 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex-shrink-0"
                >
                  <Send size={18} />
                </button>
              </div>
            </>
          ) : (
            <div className="flex-1 flex items-center justify-center text-gray-400 text-sm">
              Chọn user để chat
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
