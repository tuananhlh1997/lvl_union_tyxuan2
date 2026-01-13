import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export interface Tab {
  id: string
  label: string
  path: string
  component: string
}

interface TabStore {
  tabs: Tab[]
  activeTabId: string | null
  closedTabs: string[]
  addTab: (tab: Tab) => void
  removeTab: (id: string) => void
  setActiveTab: (id: string) => void
  clearTabs: () => void
  isTabClosed: (id: string) => boolean
  clearClosedTab: (id: string) => void
}

export const useTabStore = create<TabStore>()(
  persist(
    (set, get) => ({
      tabs: [],
      activeTabId: null,
      closedTabs: [],
      addTab: (tab: Tab) =>
        set((state) => {
          const exists = state.tabs.find((t) => t.id === tab.id)
          if (exists) {
            return { activeTabId: tab.id }
          }
          return {
            tabs: [...state.tabs, tab],
            activeTabId: tab.id,
          }
        }),
      removeTab: (id: string) =>
        set((state) => {
          const newTabs = state.tabs.filter((t) => t.id !== id)
          let newActiveTabId = state.activeTabId
          if (state.activeTabId === id) {
            newActiveTabId = newTabs.length > 0 ? newTabs[newTabs.length - 1].id : null
          }
          return {
            tabs: newTabs,
            activeTabId: newActiveTabId,
            closedTabs: [...state.closedTabs, id],
          }
        }),
      setActiveTab: (id: string) => set({ activeTabId: id }),
      clearTabs: () => set({ tabs: [], activeTabId: null }),
      isTabClosed: (id: string) => {
        return get().closedTabs.includes(id)
      },
      clearClosedTab: (id: string) => {
        set((state) => ({
          closedTabs: state.closedTabs.filter(tabId => tabId !== id),
        }))
      },
    }),
    {
      name: 'tab-store',
    }
  )
)
