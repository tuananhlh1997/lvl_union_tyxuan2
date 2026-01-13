import { useState, useEffect, useRef } from "react";

export interface UseColumnVisibilityProps {
  defaultVisibleColumns: string[];
}

export const useColumnVisibility = ({ defaultVisibleColumns }: UseColumnVisibilityProps) => {
  const [visibleColumns, setVisibleColumns] = useState<Set<string>>(
    () => new Set(defaultVisibleColumns)
  );
  const [showColumnSidebar, setShowColumnSidebar] = useState(false);
  const sidebarRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (!showColumnSidebar) return;

      const isClickOnSidebar = sidebarRef.current?.contains(event.target as Node);
      const isClickOnButton = buttonRef.current?.contains(event.target as Node);

      if (!isClickOnSidebar && !isClickOnButton) {
        setShowColumnSidebar(false);
      }
    };

    if (showColumnSidebar) {
      document.addEventListener("mousedown", handleClickOutside);
      return () => document.removeEventListener("mousedown", handleClickOutside);
    }
  }, [showColumnSidebar]);

  const toggleColumn = (field: string) => {
    const newVisible = new Set(visibleColumns);
    if (newVisible.has(field)) {
      newVisible.delete(field);
    } else {
      newVisible.add(field);
    }
    setVisibleColumns(newVisible);
  };

  return {
    visibleColumns,
    setVisibleColumns,
    showColumnSidebar,
    setShowColumnSidebar,
    sidebarRef,
    buttonRef,
    toggleColumn,
  };
};
