import { useState, useEffect, useRef, useCallback, useMemo, useDeferredValue } from 'react'

/**
 * Hook debounce value - trì hoãn cập nhật giá trị
 * Sử dụng cho search input, filter, etc.
 * 
 * @param value - Giá trị cần debounce
 * @param delay - Thời gian trì hoãn (ms), mặc định 300ms
 * @returns Giá trị đã được debounce
 * 
 * @example
 * const [searchTerm, setSearchTerm] = useState('')
 * const debouncedSearch = useDebounce(searchTerm, 500)
 * 
 * useEffect(() => {
 *   // Gọi API với debouncedSearch
 *   fetchData(debouncedSearch)
 * }, [debouncedSearch])
 */
export function useDebounce<T>(value: T, delay: number = 300): T {
    const [debouncedValue, setDebouncedValue] = useState<T>(value)

    useEffect(() => {
        const timer = setTimeout(() => {
            setDebouncedValue(value)
        }, delay)

        return () => {
            clearTimeout(timer)
        }
    }, [value, delay])

    return debouncedValue
}

/**
 * Hook debounce callback - tạo hàm callback với debounce
 * Sử dụng cho các hàm xử lý cần debounce
 * 
 * @param callback - Hàm callback gốc
 * @param delay - Thời gian trì hoãn (ms), mặc định 300ms
 * @returns Hàm callback đã được debounce
 * 
 * @example
 * const handleSearch = useDebounceCallback((value: string) => {
 *   fetchSearchResults(value)
 * }, 500)
 * 
 * <input onChange={(e) => handleSearch(e.target.value)} />
 */
export function useDebounceCallback<T extends (...args: any[]) => any>(
    callback: T,
    delay: number = 300
): (...args: Parameters<T>) => void {
    const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null)
    const callbackRef = useRef(callback)

    // Luôn cập nhật ref để có callback mới nhất
    useEffect(() => {
        callbackRef.current = callback
    }, [callback])

    // Cleanup khi unmount
    useEffect(() => {
        return () => {
            if (timeoutRef.current) {
                clearTimeout(timeoutRef.current)
            }
        }
    }, [])

    return useCallback((...args: Parameters<T>) => {
        if (timeoutRef.current) {
            clearTimeout(timeoutRef.current)
        }

        timeoutRef.current = setTimeout(() => {
            callbackRef.current(...args)
        }, delay)
    }, [delay])
}

/**
 * Hook throttle callback - giới hạn tần suất gọi hàm
 * Sử dụng cho scroll, resize, mouse move, etc.
 * 
 * @param callback - Hàm callback gốc
 * @param delay - Khoảng thời gian tối thiểu giữa các lần gọi (ms), mặc định 300ms
 * @returns Hàm callback đã được throttle
 * 
 * @example
 * const handleScroll = useThrottleCallback(() => {
 *   console.log('Scrolling...')
 * }, 100)
 * 
 * useEffect(() => {
 *   window.addEventListener('scroll', handleScroll)
 *   return () => window.removeEventListener('scroll', handleScroll)
 * }, [handleScroll])
 */
export function useThrottleCallback<T extends (...args: any[]) => any>(
    callback: T,
    delay: number = 300
): (...args: Parameters<T>) => void {
    const lastRunRef = useRef<number>(0)
    const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null)
    const callbackRef = useRef(callback)

    // Luôn cập nhật ref để có callback mới nhất
    useEffect(() => {
        callbackRef.current = callback
    }, [callback])

    // Cleanup khi unmount
    useEffect(() => {
        return () => {
            if (timeoutRef.current) {
                clearTimeout(timeoutRef.current)
            }
        }
    }, [])

    return useCallback((...args: Parameters<T>) => {
        const now = Date.now()
        const timeSinceLastRun = now - lastRunRef.current

        if (timeSinceLastRun >= delay) {
            lastRunRef.current = now
            callbackRef.current(...args)
        } else {
            // Schedule để chạy sau khi hết thời gian throttle
            if (timeoutRef.current) {
                clearTimeout(timeoutRef.current)
            }
            timeoutRef.current = setTimeout(() => {
                lastRunRef.current = Date.now()
                callbackRef.current(...args)
            }, delay - timeSinceLastRun)
        }
    }, [delay])
}

/**
 * Hook throttle value - giới hạn tần suất cập nhật giá trị
 * 
 * @param value - Giá trị cần throttle
 * @param delay - Khoảng thời gian tối thiểu giữa các lần cập nhật (ms)
 * @returns Giá trị đã được throttle
 */
export function useThrottle<T>(value: T, delay: number = 300): T {
    const [throttledValue, setThrottledValue] = useState<T>(value)
    const lastRunRef = useRef<number>(Date.now())
    const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null)

    useEffect(() => {
        const now = Date.now()
        const timeSinceLastRun = now - lastRunRef.current

        if (timeSinceLastRun >= delay) {
            lastRunRef.current = now
            setThrottledValue(value)
        } else {
            if (timeoutRef.current) {
                clearTimeout(timeoutRef.current)
            }
            timeoutRef.current = setTimeout(() => {
                lastRunRef.current = Date.now()
                setThrottledValue(value)
            }, delay - timeSinceLastRun)
        }

        return () => {
            if (timeoutRef.current) {
                clearTimeout(timeoutRef.current)
            }
        }
    }, [value, delay])

    return throttledValue
}

/**
 * Hook để tạo stable debounced search state
 * Kết hợp input state và debounced value
 * 
 * @param initialValue - Giá trị khởi tạo
 * @param delay - Thời gian debounce (ms)
 * @returns [inputValue, debouncedValue, setInputValue, setImmediateValue]
 * 
 * @example
 * const [search, debouncedSearch, setSearch, setImmediate] = useDebouncedState('', 500)
 * 
 * // Trong useQuery
 * useQuery({
 *   queryKey: ['items', debouncedSearch],
 *   queryFn: () => fetchItems(debouncedSearch),
 * })
 * 
 * <input value={search} onChange={(e) => setSearch(e.target.value)} />
 */
export function useDebouncedState<T>(
    initialValue: T,
    delay: number = 300
): [T, T, (value: T) => void, (value: T) => void] {
    const [value, setValue] = useState<T>(initialValue)
    const debouncedValue = useDebounce(value, delay)

    // Set immediate value (bypass debounce)
    const setImmediate = useCallback((newValue: T) => {
        setValue(newValue)
    }, [])

    return [value, debouncedValue, setValue, setImmediate]
}

/**
 * Hook để xử lý API call với debounce built-in
 * Tự động cancel request cũ khi có request mới
 * 
 * @param asyncFn - Async function cần gọi
 * @param delay - Thời gian debounce
 * @returns { execute, isLoading, error, data }
 */
export function useDebouncedAsync<T, A extends any[]>(
    asyncFn: (...args: A) => Promise<T>,
    delay: number = 300
) {
    const [isLoading, setIsLoading] = useState(false)
    const [error, setError] = useState<Error | null>(null)
    const [data, setData] = useState<T | null>(null)

    const abortControllerRef = useRef<AbortController | null>(null)
    const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null)

    const execute = useCallback((...args: A) => {
        // Cancel previous timeout
        if (timeoutRef.current) {
            clearTimeout(timeoutRef.current)
        }

        // Cancel previous request
        if (abortControllerRef.current) {
            abortControllerRef.current.abort()
        }

        timeoutRef.current = setTimeout(async () => {
            setIsLoading(true)
            setError(null)

            abortControllerRef.current = new AbortController()

            try {
                const result = await asyncFn(...args)
                setData(result)
            } catch (err) {
                if ((err as Error).name !== 'AbortError') {
                    setError(err as Error)
                }
            } finally {
                setIsLoading(false)
            }
        }, delay)
    }, [asyncFn, delay])

    // Cleanup
    useEffect(() => {
        return () => {
            if (timeoutRef.current) {
                clearTimeout(timeoutRef.current)
            }
            if (abortControllerRef.current) {
                abortControllerRef.current.abort()
            }
        }
    }, [])

    const reset = useCallback(() => {
        setData(null)
        setError(null)
        setIsLoading(false)
    }, [])

    return { execute, isLoading, error, data, reset }
}

/**
 * Hook sử dụng useDeferredValue để tối ưu INP
 * Cho phép input responsive trong khi filter chạy ở background
 * 
 * @param value - Giá trị cần defer
 * @returns Giá trị đã được defer - render với priority thấp hơn
 * 
 * @example
 * const [search, setSearch] = useState('')
 * const deferredSearch = useDeferredSearch(search)
 * 
 * // Filter với deferredSearch - không block input
 * const filteredData = useMemo(() => 
 *   data.filter(item => item.name.includes(deferredSearch)),
 *   [data, deferredSearch]
 * )
 */
export function useDeferredSearch<T>(value: T): T {
    return useDeferredValue(value)
}

/**
 * Hook kết hợp debounce + defer để tối ưu search tối đa
 * - Debounce: Giảm số lần re-render
 * - Defer: Không block input khi filter
 * 
 * @param value - Giá trị search
 * @param delay - Thời gian debounce (ms)
 * @returns Giá trị đã được debounce và defer
 */
export function useOptimizedSearch<T>(value: T, delay: number = 300): T {
    const debouncedValue = useDebounce(value, delay)
    return useDeferredValue(debouncedValue)
}
