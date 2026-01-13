export const formatDateForInput = (dateString?: string | null) => {
  if (!dateString) return ''
  const datePart = dateString.split('T')[0]
  return datePart
}

export const formatDateDisplay = (dateString?: string | null) => {
  if (!dateString) return '-'
  const parts = dateString.split('T')[0].split('-')
  if (parts.length === 3) {
    return `${parts[2]}/${parts[1]}/${parts[0]}`
  }
  const date = new Date(dateString)
  if (isNaN(date.getTime())) return '-'
  const day = String(date.getDate()).padStart(2, '0')
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const year = date.getFullYear()
  return `${day}/${month}/${year}`
}
