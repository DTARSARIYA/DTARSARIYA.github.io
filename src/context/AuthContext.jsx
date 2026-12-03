import { createContext, useCallback, useContext, useEffect, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { api, setCachedCsrfToken } from '../services/api'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const location = useLocation()
  const [admin, setAdmin] = useState(null)
  const [authLoading, setAuthLoading] = useState(false)
  const [checkedOnce, setCheckedOnce] = useState(false)

  const isAdminRoute = location.pathname.startsWith('/admin')
  const hasBackendInCurrentEnv = !(import.meta.env.PROD && !import.meta.env.VITE_API_URL)

  const checkSession = useCallback(async () => {
    if (!hasBackendInCurrentEnv) {
      setAdmin(null)
      setAuthLoading(false)
      setCheckedOnce(true)
      return
    }
    setAuthLoading(true)
    try {
      const res = await api.get('/api/auth/me')
      setAdmin(res?.admin || null)
      if (res?.csrfToken) setCachedCsrfToken(res.csrfToken)
    } catch {
      setAdmin(null)
    } finally {
      setAuthLoading(false)
      setCheckedOnce(true)
    }
  }, [hasBackendInCurrentEnv])

  useEffect(() => {
    if (isAdminRoute && !checkedOnce) {
      checkSession()
    }
  }, [isAdminRoute, checkedOnce, checkSession])

  const login = useCallback(async (email, password) => {
    const res = await api.post('/api/auth/login', { email, password })
    if (res?.csrfToken) setCachedCsrfToken(res.csrfToken)
    setAdmin(res?.admin || null)
    setCheckedOnce(true)
    return res
  }, [])

  const logout = useCallback(async () => {
    try {
      await api.post('/api/auth/logout')
    } finally {
      setCachedCsrfToken('')
      setAdmin(null)
      setCheckedOnce(true)
    }
  }, [])

  return (
    <AuthContext.Provider value={{ admin, authLoading: isAdminRoute && (!checkedOnce || authLoading), login, logout, checkSession }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider')
  return ctx
}
