import mongoose from 'mongoose'

export const sanitizeText = (value, maxLength = 2000) => {
  if (typeof value !== 'string') return ''
  return value.replace(/[<>]/g, '').trim().slice(0, maxLength)
}

export const sanitizeStringArray = (input, maxItemLength = 200, maxItems = 40) => {
  const arr = Array.isArray(input)
    ? input
    : typeof input === 'string'
      ? input.split(',')
      : []

  return arr
    .map((item) => sanitizeText(String(item), maxItemLength))
    .filter(Boolean)
    .slice(0, maxItems)
}

export const isSafeUrl = (value) => {
  if (value === undefined || value === null || value === '') return true
  if (typeof value !== 'string') return false
  const trimmed = value.trim()
  if (!trimmed) return true
  // Allow safe relative paths within the app/uploads
  if (trimmed.startsWith('/') && !trimmed.startsWith('//')) return true
  try {
    const parsed = new URL(trimmed)
    return parsed.protocol === 'http:' || parsed.protocol === 'https:'
  } catch {
    return false
  }
}

export const sanitizeSafeUrl = (value, fieldName = 'URL') => {
  if (!value || typeof value !== 'string') return ''
  const trimmed = value.trim()
  if (!trimmed) return ''
  if (!isSafeUrl(trimmed)) {
    const err = new Error(`Invalid ${fieldName}. Only http(s) or relative "/" paths are allowed.`)
    err.statusCode = 400
    throw err
  }
  return trimmed.slice(0, 400)
}

export const isValidEmail = (email) =>
  typeof email === 'string' && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())

export const isValidHexColor = (hex) =>
  typeof hex === 'string' && /^#[0-9a-fA-F]{6}$/.test(hex.trim())

export const isValidObjectId = (id) => mongoose.Types.ObjectId.isValid(id)
