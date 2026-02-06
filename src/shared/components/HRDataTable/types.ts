import type { MRT_ColumnDef } from 'mantine-react-table'
import type { ReactNode } from 'react'

/**
 * Action button configuration for table toolbar
 */
export interface HRTableAction {
    key: string
    label: string
    icon?: ReactNode
    color?: string
    variant?: 'filled' | 'light' | 'outline' | 'subtle'
    onClick: () => void
    loading?: boolean
    disabled?: boolean
    hidden?: boolean
}

/**
 * Column definition extending MRT_ColumnDef
 */
export type HRColumnDef<T extends Record<string, any>> = MRT_ColumnDef<T>

/**
 * Main props for HRDataTable component
 */
export interface HRDataTableProps<T extends Record<string, any>> {
    /** Column definitions */
    columns: MRT_ColumnDef<T>[]
    /** Data array */
    data: T[]
    /** Loading state */
    isLoading?: boolean
    /** Action buttons to display in toolbar */
    actions?: HRTableAction[]
    /** Default page size */
    pageSize?: number
    /** Page size options */
    pageSizeOptions?: string[]
    /** Enable row striping */
    striped?: boolean
    /** Enable hover highlight */
    highlightOnHover?: boolean
    /** Enable column borders */
    withColumnBorders?: boolean
    /** Enable sticky header */
    stickyHeader?: boolean
    /** Max height of table container */
    maxHeight?: string
    /** Max width of table (default: 100%) */
    maxWidth?: string
    /** Empty message */
    emptyMessage?: string
    /** Columns to pin left */
    pinnedColumns?: string[]
    /** Enable column resizing */
    enableColumnResizing?: boolean
    /** Enable sorting */
    enableSorting?: boolean
    /** Custom row props */
    getRowProps?: (row: { index: number; original: T }) => Record<string, any>
}
