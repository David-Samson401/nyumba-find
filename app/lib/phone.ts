export function normalizePhone(input: string): string {
  const digits = input.replace(/\D/g, '')

  if (digits.length === 9 && (digits.startsWith('7') || digits.startsWith('1'))) {
    return `+254${digits}`
  }
  if (digits.length === 10 && digits.startsWith('0')) {
    return `+254${digits.slice(1)}`
  }
  if (digits.length === 12 && digits.startsWith('254')) {
    return `+${digits}`
  }
  if (digits.length > 6 && digits.length < 16) {
    return `+${digits}`
  }

  return input
}

export function formatPhone(phone: string): string {
  const normalized = normalizePhone(phone)
  if (normalized.startsWith('+254') && normalized.length === 13) {
    return `${normalized.slice(0, 4)} ${normalized.slice(4, 7)} ${normalized.slice(7, 10)} ${normalized.slice(10)}`
  }
  return normalized
}

export function isValidKenyanPhone(phone: string): boolean {
  const digits = phone.replace(/\D/g, '')
  if (digits.length === 12 && digits.startsWith('254')) return true
  if (digits.length === 10 && digits.startsWith('0')) return true
  if (digits.length === 9 && (digits.startsWith('7') || digits.startsWith('1'))) return true
  return false
}
