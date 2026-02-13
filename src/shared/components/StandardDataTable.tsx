import React from "react";
import { AgGridReact } from "ag-grid-react";
import { ModuleRegistry, AllCommunityModule, themeQuartz } from "ag-grid-community";
import "ag-grid-community/styles/ag-theme-quartz.css";
import type { ColDef, ColGroupDef, RowSelectionOptions } from "ag-grid-community";
import { useLanguage } from "@/shared/i18n/useLanguage";

ModuleRegistry.registerModules([AllCommunityModule]);

const myTheme = themeQuartz.withParams({});

export const TABLE_HEADER_STYLE = `
  /* Fix CLS - Container có kích thước ổn định */
  .ag-theme-quartz {
    --ag-row-height: 24px;
    --ag-row-border-width: 1px;
    --ag-header-height: 36px;
  }
  
  /* Fix CLS - Header viewport có kích thước cố định */
  .ag-header-viewport {
    min-height: 36px;
  }
  
  /* Fix CLS - Center cols viewport */
  .ag-center-cols-viewport {
    /* contain removed to fix display issues */
  }
  
  /* Pagination text spacing only */
  .ag-paging-row-summary-panel span,
  .ag-paging-description span {
    margin: 0 2px;
  }
  
  /* Alignment fix for pagination elements */
  .ag-paging-panel {
    align-items: center !important;
  }
  .ag-paging-page-size {
    display: flex !important;
    align-items: center !important;
  }
  /* Force the internal label and wrapper to align center */
  .ag-paging-page-size .ag-picker-field {
    display: flex !important;
    align-items: center !important;
    gap: 8px !important;
    height: 100% !important;
  }
  /* Remove default margins/heights that cause misalignment */
  .ag-paging-page-size .ag-label {
    margin: 0 !important;
    padding: 0 !important;
    line-height: normal !important;
  }
  .ag-paging-page-size .ag-picker-field-wrapper {
    min-height: 26px !important;
    height: 26px !important;
    display: flex !important;
    align-items: center !important;
  }

  /* Fix vertical alignment for navigation buttons and text */
  .ag-paging-page-summary-panel {
    display: flex !important;
    align-items: center !important;
  }
  
  .ag-paging-button {
    display: flex !important;
    align-items: center !important;
    justify-content: center !important;
    height: 24px !important; /* Fixed height for buttons */
    width: 24px !important;
  }

  .ag-paging-description {
    display: flex !important;
    align-items: center !important;
    margin: 0 4px !important;
  }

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
  
  /* CSS cho column groups */
  .header-red-bg {
    background-color: #ef4444 !important;
    color: white !important;
  }
  
  .ag-header-group-cell-label {
    justify-content: center !important;
  }
`;

export interface StandardDataTableProps<T> {
  rowData: T[];
  columnDefs: (ColDef<T> | ColGroupDef<T>)[];
  paginationPageSize?: number;
  paginationPageSizeSelector?: number[];
  onGridReady?: (params: any) => void;
  emptyMessage?: string;
  pagination?: boolean;
  showWrapper?: boolean;
  rowSelection?: RowSelectionOptions;
  selectionColumnDef?: any;
  getRowId?: (params: any) => string;
  getRowStyle?: (params: any) => any;
  getRowClass?: (params: any) => string | string[];
  enableCellTextSelection?: boolean;
  ensureDomOrder?: boolean;
  onSelectionChanged?: (params: any) => void;
  domLayout?: 'normal' | 'autoHeight' | 'print';
  onFilterChanged?: (data: T[]) => void;
  rowHeight?: number;
  suppressRowClickSelection?: boolean;
  pinnedBottomRowData?: any[];
  suppressRowTransform?: boolean;
  suppressRowVirtualisation?: boolean;
  suppressColumnVirtualisation?: boolean; // THÊM DÒNG NÀY
  headerHeight?: number;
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
      selectionColumnDef,
      getRowId,
      getRowStyle,
      getRowClass,
      enableCellTextSelection = true,
      ensureDomOrder,
      onSelectionChanged,
      domLayout,
      onFilterChanged,
      rowHeight,
      suppressRowClickSelection,
      pinnedBottomRowData,
      suppressRowTransform,
      suppressRowVirtualisation,
      suppressColumnVirtualisation, // THÊM DÒNG NÀY
      headerHeight,
    },
    ref
  ) => {
    const { language } = useLanguage();

    // AG Grid locale text based on language
    const agGridLocale = React.useMemo(() => {
      if (language === 'en') {
        return {
          filterOoo: "Filter...",
          equals: "Equals",
          notEqual: "Not equal",
          lessThan: "Less than",
          lessThanOrEqual: "Less than or equal",
          greaterThan: "Greater than",
          greaterThanOrEqual: "Greater than or equal",
          inRange: "In range",
          contains: "Contains",
          notContains: "Does not contain",
          startsWith: "Starts with",
          endsWith: "Ends with",
          page: "Page",
          more: "More",
          to: "to",
          of: "of",
          first: "First",
          last: "Last",
          next: "Next",
          previous: "Previous",
          pageSize: "Page size",
          paginationPageSizeSelector: "Page size",
        };
      }
      return {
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
        to: " đến ",
        of: " của ",
        first: "Trang đầu",
        last: "Trang cuối",
        next: "Trang sau",
        previous: "Trang trước",
        pageSize: "Kích thước trang",
        paginationPageSizeSelector: "Kích thước trang",
      };
    }, [language]);

    const handleFilterChanged = (params: any) => {
      const filteredData: any[] = []
      params.api.forEachNodeAfterFilter((node: any) => {
        filteredData.push(node.data)
      })
      onFilterChanged?.(filteredData)
    }

    const gridApiRef = React.useRef<any>(null);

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

    // Merge suppressRowClickSelection into rowSelection config
    const finalRowSelection = React.useMemo(() => {
      if (!rowSelection) return undefined;

      // If suppressRowClickSelection is provided, merge it as enableClickSelection
      if (suppressRowClickSelection !== undefined) {
        return {
          ...rowSelection,
          enableClickSelection: !suppressRowClickSelection
        };
      }

      return rowSelection;
    }, [rowSelection, suppressRowClickSelection]);

    const gridContent = (
      <div className="ag-theme-quartz" style={{ width: "100%", height: "100%", overflow: "hidden" } as any}>
        <AgGridReact
          ref={gridApiRef}
          rowData={rowData}
          columnDefs={columnDefs}
          defaultColDef={{ resizable: true, sortable: true, filter: false }}
          pagination={pagination}
          paginationPageSize={paginationPageSize}
          paginationPageSizeSelector={paginationPageSizeSelector}
          headerHeight={headerHeight || 36}
          rowHeight={rowHeight}
          theme={myTheme}
          rowSelection={finalRowSelection}
          selectionColumnDef={selectionColumnDef}
          getRowId={getRowId}
          getRowStyle={getRowStyle}
          getRowClass={getRowClass}
          enableCellTextSelection={enableCellTextSelection}
          ensureDomOrder={ensureDomOrder}
          onSelectionChanged={onSelectionChanged}
          domLayout={domLayout}
          onFilterChanged={handleFilterChanged}
          onGridReady={handleGridReady}
          localeText={agGridLocale}
          animateRows={false}
          suppressAnimationFrame={true}
          pinnedBottomRowData={pinnedBottomRowData}
          suppressRowTransform={suppressRowTransform}
          suppressRowVirtualisation={suppressRowVirtualisation}
          suppressColumnVirtualisation={suppressColumnVirtualisation} // THÊM DÒNG NÀY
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
        <div className="rounded-lg shadow flex-1 flex flex-col bg-white border border-gray-200 relative min-h-0 overflow-hidden">
          {rowData.length > 0 ? gridContent : <div className="flex items-center justify-center h-full text-gray-500"><p>{emptyMessage}</p></div>}
        </div>
      </>
    );
  }
);

StandardDataTable.displayName = "StandardDataTable";