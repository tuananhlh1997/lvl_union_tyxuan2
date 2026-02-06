import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export interface PanelItem {
  id: string
  label: string
  path: string
  component: string
}

export interface Panel {
  id: string
  items: PanelItem[]
  activeItemId: string | null
}

interface SplitPanelStore {
  panels: Panel[]
  layout: 'single' | 'vertical' | 'horizontal'
  
  addPanel: () => void
  removePanel: (panelId: string) => void
  addItemToPanel: (panelId: string, item: PanelItem) => boolean
  removeItemFromPanel: (panelId: string, itemId: string) => void
  setActiveItem: (panelId: string, itemId: string) => void
  setLayout: (layout: 'single' | 'vertical' | 'horizontal') => void
  moveItemToPanel: (itemId: string, fromPanelId: string, toPanelId: string) => void
  clearAll: () => void
}

export const useSplitPanelStore = create<SplitPanelStore>()(
  persist(
    (set, get) => ({
      panels: [{ id: 'panel-1', items: [], activeItemId: null }],
      layout: 'single',

      addPanel: () => set((state) => {
        const newPanelId = `panel-${Date.now()}`
        return {
          panels: [...state.panels, { id: newPanelId, items: [], activeItemId: null }],
          layout: state.panels.length === 1 ? 'vertical' : state.layout
        }
      }),

      removePanel: (panelId: string) => set((state) => {
        const newPanels = state.panels.filter(p => p.id !== panelId)
        return {
          panels: newPanels.length > 0 ? newPanels : [{ id: 'panel-1', items: [], activeItemId: null }],
          layout: newPanels.length <= 1 ? 'single' : state.layout
        }
      }),

      addItemToPanel: (panelId: string, item: PanelItem) => {
        const state = get()
        const panel = state.panels.find(p => p.id === panelId)
        if (!panel) {
          return false
        }
        
        const exists = panel.items.find(i => i.id === item.id)
        if (exists) {
          set({
            panels: state.panels.map(p => 
              p.id === panelId ? { ...p, activeItemId: item.id } : p
            )
          })
          return true
        }
        
        if (panel.items.length >= 5) {
          return false
        }
        
        set({
          panels: state.panels.map(p => 
            p.id === panelId 
              ? { ...p, items: [...p.items, item], activeItemId: item.id }
              : p
          )
        })
        return true
      },

      removeItemFromPanel: (panelId: string, itemId: string) => set((state) => ({
        panels: state.panels.map(panel => {
          if (panel.id === panelId) {
            const newItems = panel.items.filter(i => i.id !== itemId)
            let newActiveId = panel.activeItemId
            if (panel.activeItemId === itemId) {
              newActiveId = newItems.length > 0 ? newItems[newItems.length - 1].id : null
            }
            return { ...panel, items: newItems, activeItemId: newActiveId }
          }
          return panel
        })
      })),

      setActiveItem: (panelId: string, itemId: string) => set((state) => ({
        panels: state.panels.map(panel =>
          panel.id === panelId ? { ...panel, activeItemId: itemId } : panel
        )
      })),

      setLayout: (layout: 'single' | 'vertical' | 'horizontal') => set({ layout }),

      moveItemToPanel: (itemId: string, fromPanelId: string, toPanelId: string) => set((state) => {
        const fromPanel = state.panels.find(p => p.id === fromPanelId)
        const item = fromPanel?.items.find(i => i.id === itemId)
        
        if (!item) return state

        return {
          panels: state.panels.map(panel => {
            if (panel.id === fromPanelId) {
              const newItems = panel.items.filter(i => i.id !== itemId)
              return {
                ...panel,
                items: newItems,
                activeItemId: newItems.length > 0 ? newItems[0].id : null
              }
            }
            if (panel.id === toPanelId) {
              return {
                ...panel,
                items: [...panel.items, item],
                activeItemId: item.id
              }
            }
            return panel
          })
        }
      }),

      clearAll: () => set({
        panels: [{ id: 'panel-1', items: [], activeItemId: null }],
        layout: 'single'
      })
    }),
    {
      name: 'split-panel-store'
    }
  )
)
