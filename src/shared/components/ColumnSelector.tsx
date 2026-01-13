import React from "react";
import type { ColDef } from "ag-grid-community";

interface ColumnSelectorProps {
  columns: ColDef<any>[];
  visibleColumns: Set<string>;
  onToggleColumn: (field: string) => void;
  showSidebar: boolean;
  sidebarRef: React.RefObject<HTMLDivElement | null>;
  buttonRef: React.RefObject<HTMLButtonElement | null>;
  onToggleSidebar: (show: boolean) => void;
  disabled?: boolean;
}

export const ColumnSelector: React.FC<ColumnSelectorProps> = ({
  columns,
  visibleColumns,
  onToggleColumn,
  showSidebar,
  sidebarRef,
  buttonRef,
  onToggleSidebar,
  disabled = false,
}) => {
  return (
    <div className="relative">
      <button
        ref={buttonRef}
        onClick={() => onToggleSidebar(!showSidebar)}
        className="p-1.5 hover:bg-gray-200 rounded transition-colors flex-shrink-0 disabled:opacity-50 disabled:cursor-not-allowed"
        title="Chọn cột hiển thị"
        disabled={disabled}
      >
        <svg
          className="w-4 h-4 text-gray-600"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M10.5 6h12.75M10.5 12h12.75m-12.75 5.25h12.75M4.5 4.5v15m0 0V4.5m0 15H3m1.5-1.5H3m1.5 1.5h0m13.5-13.5h0"
          />
        </svg>
      </button>
      {showSidebar && (
        <div
          ref={sidebarRef}
          className="absolute top-full left-0 mt-1 w-64 bg-white border border-gray-200 rounded-lg shadow-lg p-3 z-50 max-h-96 overflow-y-auto"
        >
          <h3 className="font-semibold text-xs mb-3 text-gray-700 uppercase tracking-wide">
            Cột hiển thị
          </h3>
          <div className="space-y-1">
            {columns
              .filter((c) => c.field)
              .map((col) => (
                <label
                  key={col.field}
                  className="flex items-center gap-2 p-2 hover:bg-blue-50 rounded cursor-pointer group"
                >
                  <input
                    type="checkbox"
                    checked={visibleColumns.has(col.field as string)}
                    onChange={() => onToggleColumn(col.field as string)}
                    className="w-4 h-4 rounded border-gray-300 text-blue-600 cursor-pointer"
                  />
                  <span className="text-xs text-gray-700 group-hover:text-blue-600 flex-1">
                    {col.headerName}
                  </span>
                </label>
              ))}
          </div>
        </div>
      )}
    </div>
  );
};
