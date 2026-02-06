import { create } from 'zustand'
import { supabase, type Message, type OnlineUser } from './supabase'
import { useAuthStore } from '../auth/authStore'

interface ChatState {
  messages: Message[]
  onlineUsers: OnlineUser[]
  selectedUserId: string | null
  unreadCount: number
  userUnreadCount: Record<string, number>
  isOpen: boolean
  messageLimit: number
  hasMoreMessages: boolean
  
  setSelectedUser: (userId: string | null) => void
  setIsOpen: (open: boolean) => void
  sendMessage: (receiverId: string, message: string) => Promise<void>
  loadMessages: (userId: string, limit?: number) => Promise<void>
  loadMoreMessages: (userId: string) => Promise<void>
  updateOnlineStatus: () => Promise<void>
  loadOnlineUsers: () => Promise<void>
  clearOldMessages: () => Promise<void>
  subscribeToMessages: () => () => void
  clearUserUnread: (userId: string) => void
}

export const useChatStore = create<ChatState>((set, get) => ({
  messages: [],
  onlineUsers: [],
  selectedUserId: null,
  unreadCount: 0,
  userUnreadCount: {},
  isOpen: false,
  messageLimit: 20,
  hasMoreMessages: false,

  setSelectedUser: (userId) => set({ selectedUserId: userId }),
  
  setIsOpen: (open) => set({ isOpen: open }),

  clearUserUnread: (userId) => {
    set((state) => {
      const count = state.userUnreadCount[userId] || 0
      return {
        userUnreadCount: { ...state.userUnreadCount, [userId]: 0 },
        unreadCount: Math.max(0, state.unreadCount - count)
      }
    })
  },

  sendMessage: async (receiverId, message) => {
    if (!supabase) return
    const user = useAuthStore.getState().user
    if (!user) return

    const { data } = await supabase.from('messages').insert({
      sender_id: user.user_ID,
      sender_name: user.fullName,
      receiver_id: receiverId,
      message,
    }).select().single()

    if (data) {
      set((state) => ({ messages: [...state.messages, data as Message] }))
    }
  },

  loadMessages: async (userId, limit) => {
    if (!supabase) return
    const user = useAuthStore.getState().user
    if (!user) return

    const messageLimit = limit || get().messageLimit

    const { data } = await supabase
      .from('messages')
      .select('*')
      .or(`and(sender_id.eq.${user.user_ID},receiver_id.eq.${userId}),and(sender_id.eq.${userId},receiver_id.eq.${user.user_ID})`)
      .order('created_at', { ascending: false })
      .limit(messageLimit)

    const messages = (data || []).reverse()
    set({ messages, hasMoreMessages: (data?.length || 0) >= messageLimit })
  },

  loadMoreMessages: async (userId) => {
    if (!supabase) return
    const user = useAuthStore.getState().user
    if (!user) return

    const { messages, messageLimit } = get()
    const oldestMessage = messages[0]
    if (!oldestMessage) return

    const { data } = await supabase
      .from('messages')
      .select('*')
      .or(`and(sender_id.eq.${user.user_ID},receiver_id.eq.${userId}),and(sender_id.eq.${userId},receiver_id.eq.${user.user_ID})`)
      .lt('created_at', oldestMessage.created_at)
      .order('created_at', { ascending: false })
      .limit(messageLimit)

    const newMessages = (data || []).reverse()
    set({ 
      messages: [...newMessages, ...messages],
      hasMoreMessages: (data?.length || 0) >= messageLimit
    })
  },

  updateOnlineStatus: async () => {
    if (!supabase) return
    const user = useAuthStore.getState().user
    if (!user) return

    await supabase.from('online_users').upsert({
      user_id: user.user_ID,
      user_name: user.fullName,
      last_seen: new Date().toISOString(),
    })
  },

  loadOnlineUsers: async () => {
    if (!supabase) return
    const user = useAuthStore.getState().user
    if (!user) return

    const oneMinuteAgo = new Date(Date.now() - 60 * 1000).toISOString()
    
    const { data } = await supabase
      .from('online_users')
      .select('*')
      .neq('user_id', user.user_ID)
      .gte('last_seen', oneMinuteAgo)

    set({ onlineUsers: data || [] })
  },

  clearOldMessages: async () => {
    if (!supabase) return
    const today = new Date()
    today.setHours(0, 0, 0, 0)
    
    await supabase
      .from('messages')
      .delete()
      .lt('created_at', today.toISOString())
  },

  subscribeToMessages: () => {
    if (!supabase) return () => {}
    const user = useAuthStore.getState().user
    if (!user) return () => {}

    const channel = supabase
      .channel('messages')
      .on('postgres_changes', 
        { event: 'INSERT', schema: 'public', table: 'messages' },
        (payload) => {
          const newMessage = payload.new as Message
          const { selectedUserId, messages } = get()
          
          // Kiểm tra xem tin nhắn đã tồn tại chưa (tránh duplicate)
          const messageExists = messages.some(m => m.id === newMessage.id)
          
          if (
            (newMessage.sender_id === selectedUserId && newMessage.receiver_id === user.user_ID) ||
            (newMessage.sender_id === user.user_ID && newMessage.receiver_id === selectedUserId)
          ) {
            if (!messageExists) {
              set((state) => ({ messages: [...state.messages, newMessage] }))
            }
          }
          
          // Cập nhật unread count cho người nhận
          if (newMessage.receiver_id === user.user_ID && newMessage.sender_id !== selectedUserId) {
            set((state) => ({ 
              unreadCount: state.unreadCount + 1,
              userUnreadCount: {
                ...state.userUnreadCount,
                [newMessage.sender_id]: (state.userUnreadCount[newMessage.sender_id] || 0) + 1
              }
            }))
          }
        }
      )
      .subscribe()

    return () => {
      if (supabase && channel) {
        try {
          supabase.removeChannel(channel)
        } catch (error) {
          console.error('Error removing channel:', error)
        }
      }
    }
  },
}))
