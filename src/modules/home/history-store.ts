import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export interface HistoryItem {
  id: string
  label: string
  path: string
  component: string
  timestamp: number
  pinned?: boolean
}

interface HistoryStore {
  history: HistoryItem[]
  addToHistory: (item: Omit<HistoryItem, 'timestamp'>) => void
  removeFromHistory: (id: string) => void
  clearHistory: () => void
  clearUnpinned: () => void
  togglePin: (id: string) => void
}

export const useHistoryStore = create<HistoryStore>()(
  persist(
    (set) => ({
      history: [],
      
      addToHistory: (item) => set((state) => {
        const exists = state.history.find(h => h.id === item.id)
        if (exists) {
          // Update timestamp if exists
          return {
            history: state.history.map(h => 
              h.id === item.id 
                ? { ...h, ...item, timestamp: Date.now() }
                : h
            )
          }
        }
        // Add new item
        return {
          history: [...state.history, { ...item, timestamp: Date.now() }]
        }
      }),
      
      removeFromHistory: (id) => set((state) => ({
        history: state.history.filter(h => h.id !== id)
      })),
      
      clearHistory: () => set({ history: [] }),
      
      clearUnpinned: () => set((state) => ({
        history: state.history.filter(h => h.pinned)
      })),
      
      togglePin: (id) => set((state) => ({
        history: state.history.map(h => 
          h.id === id ? { ...h, pinned: !h.pinned } : h
        )
      }))
    }),
    {
      name: 'page-history-store'
    }
  )
)
