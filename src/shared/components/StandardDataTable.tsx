import React, { useEffect } from "react";
import { AgGridReact } from "ag-grid-react";
import { ModuleRegistry, AllCommunityModule, themeQuartz } from "ag-grid-community";
import "ag-grid-community/styles/ag-theme-quartz.css";
import type { ColDef, RowSelectionOptions } from "ag-grid-community";

ModuleRegistry.registerModules([AllCommunityModule]);

const myTheme = themeQuartz.withParams({});

export const TABLE_HEADER_STYLE = `
  .ag-header-cell-text { font-weight: bold; font-size: 11px; }
  .ag-cell { 
    font-size: 11px !important; 
    padding: 0 4px !important;
    line-height: 24px !important;
    border-right: 1px solid #e5e7eb !important;
  }
  .ag-header-cell {
    border-right: 1px solid #e5e7eb !important;
  }
  .ag-row { 
    height: 24px !important;
    min-height: 24px !important;
    max-height: 24px !important;
  }
  .ag-theme-quartz .ag-row {
    border-bottom: 1px solid #d1d5db;
    margin-bottom: 0 !important;
    margin-top: 0 !important;
  }
  .ag-theme-quartz {
    --ag-row-height: 24px;
    --ag-row-border-width: 1px;
  }
  .ag-center-aligned {
    display: flex;
    align-items: center;
    justify-content: center;
    height: 100%;
  }
  .ag-header-cell-text.ag-center-aligned {
    text-align: center !important;
  }
  .ag-header-cell[col-id="0"] .ag-header-cell-text {
    text-align: center !important;
    display: flex !important;
    justify-content: center !important;
  }
  .ag-row-no-focus:not(.ag-row-hover) {
    background-color: white;
  }
  .ag-paging-panel {
    height: 36px !important;
    padding: 0 !important;
  }
  .ag-paging-panel select {
    max-height: 200px !important;
  }
  .ag-paging-panel select option {
    padding: 2px 4px !important;
  }
  .ag-filter-icon {
    width: 12px !important;
    height: 12px !important;
    font-size: 10px !important;
  }
  .ag-header-icon svg {
    width: 12px !important;
    height: 12px !important;
  }
  #ag-10-label {
    font-size: 0 !important;
  }
  #ag-10-label::before {
    content: "Kích thước trang:" !important;
    font-size: 12px !important;
  }
`;

export interface StandardDataTableProps<T> {
  rowData: T[];
  columnDefs: ColDef<T>[];
  paginationPageSize?: number;
  paginationPageSizeSelector?: number[];
  onGridReady?: (params: any) => void;
  emptyMessage?: string;
  pagination?: boolean;
  showWrapper?: boolean;
  rowSelection?: 'single' | 'multiple' | RowSelectionOptions;
  getRowId?: (params: any) => string;
  suppressRowClickSelection?: boolean;
  getRowStyle?: (params: any) => any;
  enableCellTextSelection?: boolean;
  ensureDomOrder?: boolean;
  onSelectionChanged?: (params: any) => void;
  isRowSelectable?: (params: any) => boolean;
  domLayout?: 'normal' | 'autoHeight' | 'print';
}

export const StandardDataTable = React.forwardRef<any, StandardDataTableProps<any>>(
  (
    {
      rowData,
      columnDefs,
      paginationPageSize = 50,
      paginationPageSizeSelector = [50, 100, 200, 500],
      onGridReady,
      emptyMessage = "Vui lòng nhấn \"Tìm kiếm\" để xem dữ liệu",
      pagination = true,
      showWrapper = true,
      rowSelection,
      getRowId,
      suppressRowClickSelection,
      getRowStyle,
      enableCellTextSelection,
      ensureDomOrder,
      onSelectionChanged,
      isRowSelectable,
      domLayout,
    },
    ref
  ) => {
    const gridApiRef = React.useRef<any>(null);

    useEffect(() => {
      if (gridApiRef.current && rowData.length > 0) {
        // Auto size removed - using fixed column widths
      }
    }, [rowData]);

    const handleGridReady = (params: any) => {
      gridApiRef.current = params.api;
      if (ref) {
        if (typeof ref === "function") {
          ref(params.api);
        } else {
          ref.current = params.api;
        }
      }
      onGridReady?.(params);
    };

    const gridContent = (
      <div className="ag-theme-quartz" style={{ width: "100%", height: "100%" } as any}>
        <AgGridReact
          ref={gridApiRef}
          rowData={rowData}
          columnDefs={columnDefs}
          defaultColDef={{ resizable: true, sortable: true, filter: false }}
          pagination={pagination}
          paginationPageSize={paginationPageSize}
          paginationPageSizeSelector={paginationPageSizeSelector}
          headerHeight={36}
          theme={myTheme}
          rowSelection={rowSelection}
          getRowId={getRowId}
          getRowStyle={getRowStyle}
          enableCellTextSelection={enableCellTextSelection}
          ensureDomOrder={ensureDomOrder}
          isRowSelectable={isRowSelectable}
          onSelectionChanged={onSelectionChanged}
          domLayout={domLayout}
          suppressRowClickSelection={suppressRowClickSelection}
          localeText={{
            filterOoo: "Lọc...",
            equals: "Bằng",
            notEqual: "Không bằng",
            lessThan: "Nhỏ hơn",
            lessThanOrEqual: "Nhỏ hơn hoặc bằng",
            greaterThan: "Lớn hơn",
            greaterThanOrEqual: "Lớn hơn hoặc bằng",
            inRange: "Trong khoảng",
            contains: "Chứa",
            notContains: "Không chứa",
            startsWith: "Bắt đầu bằng",
            endsWith: "Kết thúc bằng",
            page: "Trang",
            more: "Thêm",
            to: "đến",
            of: "của",
            first: "Trang đầu",
            last: "Trang cuối",
            next: "Trang sau",
            previous: "Trang trước",
            pageSize: "Kích thước trang",
            paginationPageSizeSelector: "Kích thước trang",
          }}
          onGridReady={handleGridReady}
        />
      </div>
    );

    if (!showWrapper) {
      return (
        <>
          <style>{TABLE_HEADER_STYLE}</style>
          {rowData.length > 0 ? gridContent : <div className="flex items-center justify-center h-full text-gray-500"><p>{emptyMessage}</p></div>}
        </>
      );
    }

    return (
      <>
        <style>{TABLE_HEADER_STYLE}</style>
        <div className="rounded-lg shadow flex-1 overflow-hidden flex flex-col bg-white border border-gray-200 relative">
          {rowData.length > 0 ? gridContent : <div className="flex items-center justify-center h-full text-gray-500"><p>{emptyMessage}</p></div>}
        </div>
      </>
    );
  }
);

StandardDataTable.displayName = "StandardDataTable";