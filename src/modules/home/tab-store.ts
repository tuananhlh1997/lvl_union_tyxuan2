import { create } from 'zustand'

export interface Tab {
  id: string
  label: string
  path: string
  component: string
}

interface TabStore {
  tabs: Tab[]
  activeTabId: string | null
  addTab: (tab: Tab) => void
  removeTab: (id: string) => void
  setActiveTab: (id: string) => void
  clearTabs: () => void
}

export const useTabStore = create<TabStore>((set) => ({
  tabs: [],
  activeTabId: null,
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
      }
    }),
  setActiveTab: (id: string) => set({ activeTabId: id }),
  clearTabs: () => set({ tabs: [], activeTabId: null }),
}))
