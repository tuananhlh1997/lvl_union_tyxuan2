import { createClient, SupabaseClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || ''
const supabaseKey = import.meta.env.VITE_SUPABASE_ANON_KEY || ''

let supabaseInstance: SupabaseClient | null = null

// Singleton pattern để tránh tạo nhiều instance
const getSupabaseClient = () => {
  if (!supabaseInstance && supabaseUrl && supabaseKey) {
    supabaseInstance = createClient(supabaseUrl, supabaseKey, {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
        storageKey: 'hr-chat-auth',
      }
    })
  }
  return supabaseInstance
}

export const supabase = getSupabaseClient()

export interface Message {
  id: string
  sender_id: string
  sender_name: string
  receiver_id: string
  message: string
  created_at: string
}

export interface OnlineUser {
  user_id: string
  user_name: string
  last_seen: string
}
