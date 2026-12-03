import { useEffect, useState } from 'react'

const computeReduced = () => {
  if (typeof window === 'undefined') return false
  const osReduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false
  const cmsDisabled = document.documentElement.getAttribute('data-cms-no-motion') === 'true'
  return osReduced || cmsDisabled
}

export function usePrefersReducedMotion() {
  const [reduced, setReduced] = useState(computeReduced)

  useEffect(() => {
    if (typeof window === 'undefined') return
    const mediaQuery = window.matchMedia?.('(prefers-reduced-motion: reduce)')
    const sync = () => setReduced(computeReduced())

    mediaQuery?.addEventListener('change', sync)

    const observer = new MutationObserver(sync)
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-cms-no-motion'],
    })

    return () => {
      mediaQuery?.removeEventListener('change', sync)
      observer.disconnect()
    }
  }, [])

  return reduced
}
