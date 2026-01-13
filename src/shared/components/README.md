# Standard Data Table Components

Bộ component tái sử dụng để xây dựng các trang danh sách dữ liệu với định dạng chuẩn.

## Components

### 1. StandardDataTable
Component table chính với ag-grid, hỗ trợ pagination, filter, sort.

**Props:**
- `rowData: T[]` - Dữ liệu hiển thị
- `columnDefs: ColDef<T>[]` - Định nghĩa cột
- `paginationPageSize?: number` - Số dòng mỗi trang (default: 50)
- `paginationPageSizeSelector?: number[]` - Các tùy chọn kích thước trang
- `onGridReady?: (params: any) => void` - Callback khi grid sẵn sàng
- `emptyMessage?: string` - Thông báo khi không có dữ liệu

**Ví dụ:**
```tsx
import { StandardDataTable } from "@/shared/components";
import type { ColDef } from "ag-grid-community";

const columns: ColDef<MyData>[] = [
  { field: "id", headerName: "ID", width: 100 },
  { field: "name", headerName: "Tên", width: 200 },
];

<StandardDataTable
  rowData={data}
  columnDefs={columns}
  paginationPageSize={50}
/>
```

### 2. ColumnSelector
Component để chọn cột hiển thị/ẩn.

**Props:**
- `columns: ColDef<any>[]` - Danh sách cột
- `visibleColumns: Set<string>` - Set các cột đang hiển thị
- `onToggleColumn: (field: string) => void` - Callback toggle cột
- `showSidebar: boolean` - Trạng thái hiển thị sidebar
- `sidebarRef: React.RefObject<HTMLDivElement>` - Ref sidebar
- `buttonRef: React.RefObject<HTMLButtonElement>` - Ref button
- `onToggleSidebar: (show: boolean) => void` - Callback toggle sidebar
- `disabled?: boolean` - Disable button

**Ví dụ:**
```tsx
import { ColumnSelector } from "@/shared/components";
import { useColumnVisibility } from "@/shared/hooks";

const { visibleColumns, showColumnSidebar, sidebarRef, buttonRef, toggleColumn, setShowColumnSidebar } = 
  useColumnVisibility({ defaultVisibleColumns: ["id", "name"] });

<ColumnSelector
  columns={columns}
  visibleColumns={visibleColumns}
  onToggleColumn={toggleColumn}
  showSidebar={showColumnSidebar}
  sidebarRef={sidebarRef}
  buttonRef={buttonRef}
  onToggleSidebar={setShowColumnSidebar}
  disabled={data.length === 0}
/>
```

### 3. DateRangeFilter
Component để chọn khoảng thời gian.

**Props:**
- `getAll: boolean` - Chọn tất cả hay khoảng thời gian
- `onGetAllChange: (value: boolean) => void` - Callback thay đổi mode
- `fromDate: string` - Ngày bắt đầu
- `onFromDateChange: (value: string) => void` - Callback thay đổi ngày bắt đầu
- `toDate: string` - Ngày kết thúc
- `onToDateChange: (value: string) => void` - Callback thay đổi ngày kết thúc

**Ví dụ:**
```tsx
import { DateRangeFilter } from "@/shared/components";

<DateRangeFilter
  getAll={getAll}
  onGetAllChange={setGetAll}
  fromDate={fromDate}
  onFromDateChange={setFromDate}
  toDate={toDate}
  onToDateChange={setToDate}
/>
```

## Hooks

### useColumnVisibility
Hook để quản lý hiển thị/ẩn cột.

**Props:**
- `defaultVisibleColumns: string[]` - Danh sách cột mặc định hiển thị

**Returns:**
- `visibleColumns: Set<string>` - Set các cột đang hiển thị
- `setVisibleColumns: (columns: Set<string>) => void` - Set cột hiển thị
- `showColumnSidebar: boolean` - Trạng thái sidebar
- `setShowColumnSidebar: (show: boolean) => void` - Set trạng thái sidebar
- `sidebarRef: React.RefObject<HTMLDivElement>` - Ref sidebar
- `buttonRef: React.RefObject<HTMLButtonElement>` - Ref button
- `toggleColumn: (field: string) => void` - Toggle cột

**Ví dụ:**
```tsx
import { useColumnVisibility } from "@/shared/hooks";

const columnVisibility = useColumnVisibility({
  defaultVisibleColumns: ["id", "name", "email"]
});
```

## Styling

`TABLE_HEADER_STYLE` - CSS chuẩn cho table, được tự động áp dụng trong StandardDataTable.

## Cách sử dụng trong trang mới

1. Import các component cần thiết:
```tsx
import { StandardDataTable, ColumnSelector, DateRangeFilter } from "@/shared/components";
import { useColumnVisibility } from "@/shared/hooks";
```

2. Định nghĩa columns:
```tsx
const columns: ColDef<MyData>[] = [
  // ... column definitions
];
```

3. Sử dụng hook:
```tsx
const columnVisibility = useColumnVisibility({
  defaultVisibleColumns: ["field1", "field2"]
});
```

4. Render components:
```tsx
<ColumnSelector
  columns={columns}
  visibleColumns={columnVisibility.visibleColumns}
  onToggleColumn={columnVisibility.toggleColumn}
  showSidebar={columnVisibility.showColumnSidebar}
  sidebarRef={columnVisibility.sidebarRef}
  buttonRef={columnVisibility.buttonRef}
  onToggleSidebar={columnVisibility.setShowColumnSidebar}
/>

<DateRangeFilter
  getAll={getAll}
  onGetAllChange={setGetAll}
  fromDate={fromDate}
  onFromDateChange={setFromDate}
  toDate={toDate}
  onToDateChange={setToDate}
/>

<StandardDataTable
  rowData={filteredData}
  columnDefs={columns.map(col => ({
    ...col,
    hide: col.field ? !columnVisibility.visibleColumns.has(col.field) : false
  }))}
/>
```
