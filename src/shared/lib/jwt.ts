export function decodeJWT(token: string) {
  try {
    const parts = token.split('.')
    if (parts.length !== 3) return null
    const decoded = JSON.parse(atob(parts[1]))
    return decoded
  } catch (err) {
    console.error('Failed to decode JWT:', err)
    return null
  }
}
