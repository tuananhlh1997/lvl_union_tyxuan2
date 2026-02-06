import { createContext, useContext, useState, type ReactNode } from 'react'

interface SidebarContextType {
  isExpanded: boolean
  isMobileOpen: boolean
  isHovered: boolean
  setIsExpanded: (value: boolean) => void
  setIsMobileOpen: (value: boolean) => void
  setIsHovered: (value: boolean) => void
  toggleSidebar: () => void
  toggleMobileSidebar: () => void
}

const SidebarContext = createContext<SidebarContextType | undefined>(undefined)

export const SidebarProvider = ({ children }: { children: ReactNode }) => {
  const [isExpanded, setIsExpanded] = useState(true)
  const [isMobileOpen, setIsMobileOpen] = useState(false)
  const [isHovered, setIsHovered] = useState(false)

  const toggleSidebar = () => setIsExpanded(!isExpanded)
  const toggleMobileSidebar = () => setIsMobileOpen(!isMobileOpen)

  return (
    <SidebarContext.Provider
      value={{
        isExpanded,
        isMobileOpen,
        isHovered,
        setIsExpanded,
        setIsMobileOpen,
        setIsHovered,
        toggleSidebar,
        toggleMobileSidebar,
      }}
    >
      {children}
    </SidebarContext.Provider>
  )
}

export const useSidebar = () => {
  const context = useContext(SidebarContext)
  if (!context) {
    throw new Error('useSidebar must be used within SidebarProvider')
  }
  return context
}
