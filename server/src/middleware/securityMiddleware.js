import crypto from 'node:crypto'

/**
 * Set basic HTTP security headers on all backend responses.
 */
export const securityHeaders = (req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff')
  res.setHeader('X-Frame-Options', 'SAMEORIGIN')
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin')
  next()
}

/**
 * Build a simple in-memory sliding-window rate limiter.
 */
export const createRateLimiter = ({ windowMs, max, message }) => {
  const hits = new Map()

  // Periodic cleanup to avoid unbounded memory growth
  const cleanupInterval = setInterval(() => {
    const now = Date.now()
    for (const [key, timestamps] of hits.entries()) {
      const fresh = timestamps.filter((ts) => now - ts < windowMs)
      if (fresh.length === 0) hits.delete(key)
      else hits.set(key, fresh)
    }
  }, windowMs)
  cleanupInterval.unref?.()

  return (req, res, next) => {
    const key = req.ip || req.socket?.remoteAddress || 'unknown'
    const now = Date.now()
    const recent = (hits.get(key) || []).filter((ts) => now - ts < windowMs)

    if (recent.length >= max) {
      const retryAfterSec = Math.ceil((windowMs - (now - recent[0])) / 1000)
      res.setHeader('Retry-After', String(Math.max(1, retryAfterSec)))
      return res.status(429).json({
        success: false,
        message: message || 'Too many requests. Please try again later.',
      })
    }

    recent.push(now)
    hits.set(key, recent)
    next()
  }
}

export const loginRateLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000,
  max: 10,
  message: 'Too many login attempts. Please wait 15 minutes before trying again.',
})

export const contactRateLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000,
  max: 10,
  message: 'Too many messages sent. Please try again later.',
})

export const CSRF_COOKIE_NAME = 'portfolio_csrf'

export const getCookieBaseOptions = ({ httpOnly = true } = {}) => {
  const isProd = process.env.NODE_ENV === 'production'
  return {
    httpOnly,
    secure: isProd,
    sameSite: isProd ? 'none' : 'lax',
    path: '/',
  }
}

export const generateCsrfToken = () => crypto.randomBytes(32).toString('hex')

export const setCsrfCookie = (res, token) => {
  res.cookie(CSRF_COOKIE_NAME, token, {
    ...getCookieBaseOptions({ httpOnly: false }),
    maxAge: 24 * 60 * 60 * 1000,
  })
}

export const getAllowedOrigins = () => {
  const configured = (process.env.CLIENT_URL || 'http://localhost:5173')
    .split(',')
    .map((s) => s.trim().replace(/\/$/, ''))
    .filter(Boolean)
  return new Set(configured)
}

/**
 * Double-submit cookie + Origin verification for cookie-authenticated state-changing endpoints.
 */
export const verifyCsrf = (req, res, next) => {
  const method = req.method.toUpperCase()
  if (method === 'GET' || method === 'HEAD' || method === 'OPTIONS') {
    return next()
  }

  // Verify Origin / Referer when present
  const allowedOrigins = getAllowedOrigins()
  const origin = req.headers.origin?.replace(/\/$/, '')
  if (origin && !allowedOrigins.has(origin)) {
    return res.status(403).json({
      success: false,
      message: 'Forbidden origin',
    })
  }

  const cookieToken = req.cookies?.[CSRF_COOKIE_NAME]
  const headerToken = req.headers['x-csrf-token']

  if (!cookieToken || !headerToken || typeof headerToken !== 'string') {
    return res.status(403).json({
      success: false,
      message: 'Missing CSRF token',
    })
  }

  const cookieBuf = Buffer.from(cookieToken)
  const headerBuf = Buffer.from(headerToken)
  if (cookieBuf.length !== headerBuf.length || !crypto.timingSafeEqual(cookieBuf, headerBuf)) {
    return res.status(403).json({
      success: false,
      message: 'Invalid CSRF token',
    })
  }

  next()
}
