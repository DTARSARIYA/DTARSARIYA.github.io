import { useCallback, useEffect, useState } from 'react'

export function useTheme() {
  const [theme, setTheme] = useState(() => {
    if (typeof window === 'undefined') return 'dark'
    const saved = window.localStorage.getItem('dt-portfolio-theme')
    if (saved === 'light' || saved === 'dark') return saved
    return 'dark'
  })

  useEffect(() => {
    const root = document.documentElement
    if (theme === 'dark') {
      root.classList.add('dark')
    } else {
      root.classList.remove('dark')
    }
  }, [theme])

  const toggleTheme = useCallback(() => {
    setTheme((prev) => {
      const next = prev === 'dark' ? 'light' : 'dark'
      window.localStorage.setItem('dt-portfolio-theme', next)
      window.localStorage.setItem('dt-portfolio-theme-user', '1')
      return next
    })
  }, [])

  const syncDefaultTheme = useCallback((defaultTheme) => {
    if (defaultTheme !== 'light' && defaultTheme !== 'dark') return
    const hasUserOverride = window.localStorage.getItem('dt-portfolio-theme-user') === '1'
    if (!hasUserOverride) {
      setTheme(defaultTheme)
      window.localStorage.setItem('dt-portfolio-theme', defaultTheme)
    }
  }, [])

  return { theme, setTheme, toggleTheme, syncDefaultTheme }
}
