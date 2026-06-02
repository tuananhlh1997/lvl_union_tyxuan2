/**
 * Utility to auto-convert API response keys from snake_case/PascalCase to camelCase.
 * This eliminates the need for per-module mapApi functions.
 */

// Convert a single key from snake_case (e.g., person_Name, date_Join_Union) to camelCase
function toCamelCase(str: string): string {
  // Handle keys starting with underscore (e.g., _2024, _2025 for year columns)
  if (str.startsWith('_')) return str

  return str
    .replace(/_([a-zA-Z0-9])/g, (_, char) => char.toUpperCase())
    // Ensure first character is lowercase
    .replace(/^[A-Z]/, (char) => char.toLowerCase())
}

/**
 * Recursively convert all keys in an object from snake_case to camelCase.
 * Handles nested objects and arrays.
 */
export function mapApiResponse<T = any>(data: any): T {
  if (data === null || data === undefined) return data
  if (Array.isArray(data)) return data.map(item => mapApiResponse(item)) as T
  if (typeof data !== 'object') return data

  const result: Record<string, any> = {}
  for (const [key, value] of Object.entries(data)) {
    const camelKey = toCamelCase(key)
    result[camelKey] = (typeof value === 'object' && value !== null && !(value instanceof Date))
      ? mapApiResponse(value)
      : value
  }
  return result as T
}

/**
 * Extract array data from API response with auto-mapping.
 * Handles the common pattern: { success: true, data: [...] }
 */
export function extractApiList<T = any>(response: any): T[] {
  const rawData = response?.data?.data
  if (!Array.isArray(rawData)) return []
  return rawData.map(item => mapApiResponse<T>(item))
}

/**
 * Extract single item from API response with auto-mapping.
 */
export function extractApiItem<T = any>(response: any): T | null {
  const rawData = response?.data?.data
  if (!rawData) return null
  return mapApiResponse<T>(rawData)
}
