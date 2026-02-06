import { useState, useMemo, useCallback } from 'react'
import { useDebounce } from './useDebounceThrottle'

export interface UseSearchFilterOptions<T> {
    /** Dữ liệu nguồn cần lọc */
    data: T[]

    /** Các trường cần tìm kiếm */
    searchFields: (keyof T)[]

    /** Thời gian debounce (ms) - mặc định 300ms */
    debounceMs?: number

    /** Có convert toLowercase không - mặc định true */
    caseSensitive?: boolean
}

export interface UseSearchFilterReturn<T> {
    /** Giá trị input hiện tại */
    searchValue: string

    /** Giá trị đã debounced (dùng để filter) */
    debouncedSearch: string

    /** Dữ liệu đã được lọc */
    filteredData: T[]

    /** Hàm cập nhật search value */
    setSearchValue: (value: string) => void

    /** Hàm xóa search */
    clearSearch: () => void

    /** Có đang trong trạng thái debouncing không */
    isDebouncing: boolean
}

/**
 * Hook để xử lý search và filter dữ liệu với debounce
 * Kết hợp input state, debounce và filtering trong một hook
 * 
 * @example
 * const { searchValue, setSearchValue, filteredData } = useSearchFilter({
 *   data: employees,
 *   searchFields: ['name', 'email', 'department'],
 *   debounceMs: 300
 * })
 * 
 * <input value={searchValue} onChange={(e) => setSearchValue(e.target.value)} />
 * <Table data={filteredData} />
 */
export function useSearchFilter<T extends Record<string, any>>({
    data,
    searchFields,
    debounceMs = 300,
    caseSensitive = false
}: UseSearchFilterOptions<T>): UseSearchFilterReturn<T> {
    const [searchValue, setSearchValue] = useState('')
    const debouncedSearch = useDebounce(searchValue, debounceMs)

    const isDebouncing = searchValue !== debouncedSearch

    const filteredData = useMemo(() => {
        if (!debouncedSearch.trim()) {
            return data
        }

        const searchTerm = caseSensitive
            ? debouncedSearch.trim()
            : debouncedSearch.toLowerCase().trim()

        return data.filter(item => {
            return searchFields.some(field => {
                const value = item[field]
                if (value === null || value === undefined) return false

                const stringValue = String(value)
                const compareValue = caseSensitive ? stringValue : stringValue.toLowerCase()

                return compareValue.includes(searchTerm)
            })
        })
    }, [data, debouncedSearch, searchFields, caseSensitive])

    const clearSearch = useCallback(() => {
        setSearchValue('')
    }, [])

    return {
        searchValue,
        debouncedSearch,
        filteredData,
        setSearchValue,
        clearSearch,
        isDebouncing
    }
}

/**
 * Hook cho trường hợp cần tách biệt việc fetch data và filter
 * Hữu ích khi cần kiểm soát thời điểm fetch API
 * 
 * @example
 * const { 
 *   inputValue, 
 *   activeQuery, 
 *   setInputValue, 
 *   applySearch 
 * } = useSearchWithTrigger({
 *   initialValue: '',
 *   debounceMs: 300
 * })
 * 
 * // Fetch khi activeQuery thay đổi
 * useQuery({
 *   queryKey: ['items', activeQuery],
 *   queryFn: () => fetchItems(activeQuery),
 *   enabled: !!activeQuery
 * })
 */
export interface UseSearchWithTriggerOptions {
    initialValue?: string
    debounceMs?: number
}

export interface UseSearchWithTriggerReturn {
    /** Giá trị input hiện tại (cập nhật ngay lập tức) */
    inputValue: string

    /** Giá trị đã được debounce */
    debouncedValue: string

    /** Giá trị đang được apply cho search/filter (chỉ thay đổi khi trigger) */
    activeQuery: string

    /** Hàm cập nhật input */
    setInputValue: (value: string) => void

    /** Hàm apply search (trigger API call) */
    applySearch: () => void

    /** Hàm auto-apply với debounce */
    applyDebouncedSearch: () => void

    /** Xóa tất cả */
    clearSearch: () => void

    /** Có đang debouncing không */
    isDebouncing: boolean
}

export function useSearchWithTrigger({
    initialValue = '',
    debounceMs = 300
}: UseSearchWithTriggerOptions = {}): UseSearchWithTriggerReturn {
    const [inputValue, setInputValue] = useState(initialValue)
    const [activeQuery, setActiveQuery] = useState(initialValue)
    const debouncedValue = useDebounce(inputValue, debounceMs)

    const isDebouncing = inputValue !== debouncedValue

    const applySearch = useCallback(() => {
        setActiveQuery(inputValue)
    }, [inputValue])

    const applyDebouncedSearch = useCallback(() => {
        setActiveQuery(debouncedValue)
    }, [debouncedValue])

    const clearSearch = useCallback(() => {
        setInputValue('')
        setActiveQuery('')
    }, [])

    return {
        inputValue,
        debouncedValue,
        activeQuery,
        setInputValue,
        applySearch,
        applyDebouncedSearch,
        clearSearch,
        isDebouncing
    }
}
