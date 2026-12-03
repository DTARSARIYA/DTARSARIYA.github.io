const API_BASE = (import.meta.env.VITE_API_URL || '').replace(/\/$/, '')
const CSRF_STORAGE_KEY = 'dt_csrf_token'

let cachedCsrfToken =
  typeof window !== 'undefined' ? window.sessionStorage.getItem(CSRF_STORAGE_KEY) || '' : ''

export const setCachedCsrfToken = (token) => {
  cachedCsrfToken = token || ''
  if (typeof window !== 'undefined') {
    if (cachedCsrfToken) {
      window.sessionStorage.setItem(CSRF_STORAGE_KEY, cachedCsrfToken)
    } else {
      window.sessionStorage.removeItem(CSRF_STORAGE_KEY)
    }
  }
}

const getCsrfCookie = () => {
  if (typeof document === 'undefined') return ''
  const match = document.cookie.match(/(?:^|;\s*)portfolio_csrf=([^;]+)/)
  return match ? decodeURIComponent(match[1]) : ''
}

export const resolveApiUrl = (path) => {
  if (!path) return ''
  if (path.startsWith('http://') || path.startsWith('https://')) return path
  const normalized = path.startsWith('/') ? path : `/${path}`
  return `${API_BASE}${normalized}`
}

export const resolveAssetUrl = (path) => {
  if (!path) return ''
  if (path.startsWith('http://') || path.startsWith('https://')) return path
  if (path.startsWith('/uploads/')) {
    return `${API_BASE}${path}`
  }
  const base = (import.meta.env.BASE_URL || '/').replace(/\/$/, '')
  const normalized = path.startsWith('/') ? path : `/${path}`
  return `${base}${normalized}`
}

async function request(path, options = {}) {
  const method = (options.method || 'GET').toUpperCase()
  const headers = { ...(options.headers || {}) }

  const isFormData = options.body instanceof FormData
  if (!isFormData && options.body !== undefined && !headers['Content-Type']) {
    headers['Content-Type'] = 'application/json'
  }

  if (method !== 'GET' && method !== 'HEAD' && method !== 'OPTIONS') {
    const csrf = getCsrfCookie() || cachedCsrfToken
    if (csrf) {
      headers['X-CSRF-Token'] = csrf
    }
  }

  const res = await fetch(resolveApiUrl(path), {
    ...options,
    method,
    headers,
    credentials: 'include',
    body: isFormData
      ? options.body
      : options.body !== undefined && typeof options.body !== 'string'
        ? JSON.stringify(options.body)
        : options.body,
  })

  let payload = null
  const contentType = res.headers.get('content-type') || ''
  if (contentType.includes('application/json')) {
    payload = await res.json().catch(() => null)
  }

  if (payload?.csrfToken) {
    setCachedCsrfToken(payload.csrfToken)
  }

  if (!res.ok) {
    const err = new Error(payload?.message || `Request failed (${res.status})`)
    err.status = res.status
    err.payload = payload
    throw err
  }

  return payload
}

export const api = {
  get: (path) => request(path, { method: 'GET' }),
  post: (path, body) => request(path, { method: 'POST', body }),
  put: (path, body) => request(path, { method: 'PUT', body }),
  patch: (path, body) => request(path, { method: 'PATCH', body }),
  delete: (path) => request(path, { method: 'DELETE' }),
  upload: (type, file) => {
    const formData = new FormData()
    formData.append('file', file)
    return request(`/api/admin/upload?type=${encodeURIComponent(type)}`, {
      method: 'POST',
      body: formData,
    })
  },
}
