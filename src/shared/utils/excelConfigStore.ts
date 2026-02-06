import { create } from 'zustand'
import type { ExcelExportOptions } from './excelExport'

interface ExcelConfigUIStore {
  isOpen: boolean
  setIsOpen: (open: boolean) => void
  toggleOpen: () => void
}

interface ExcelConfigDataStore {
  config: ExcelExportOptions | null | undefined
  setConfig: (config: ExcelExportOptions) => void
  resetConfig: () => void
}

export const useExcelConfigUIStore = create<ExcelConfigUIStore>((set) => ({
  isOpen: false,
  setIsOpen: (open) => set({ isOpen: open }),
  toggleOpen: () => set((state) => ({ isOpen: !state.isOpen })),
}))

export const useExcelConfigStore = create<ExcelConfigDataStore>((set) => ({
  config: null,
  setConfig: (config) => {
    set({ config })
    localStorage.setItem('excelConfig', JSON.stringify(config))
  },
  resetConfig: () => {
    set({ config: null })
    localStorage.removeItem('excelConfig')
  },
}))

// Load config from localStorage on app start
if (typeof window !== 'undefined') {
  const savedConfig = localStorage.getItem('excelConfig')
  if (savedConfig) {
    try {
      useExcelConfigStore.setState({ config: JSON.parse(savedConfig) })
    } catch (e) {
      localStorage.removeItem('excelConfig')
    }
  }
}
