import { useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { usePrefersReducedMotion } from '../hooks/useReducedMotion'
import { usePortfolio } from '../context/PortfolioContext'

export default function LoadingScreen({ onComplete }) {
  const { profile, settings } = usePortfolio()
  const [visible, setVisible] = useState(
    () => typeof window !== 'undefined' && !window.location.pathname.includes('/admin')
  )
  const reducedMotion = usePrefersReducedMotion()
  const logoText = settings?.logoText || profile?.brandLogo || 'DT.'

  useEffect(() => {
    const duration = reducedMotion ? 150 : 750
    const timer = setTimeout(() => {
      setVisible(false)
      onComplete?.()
    }, duration)
    return () => clearTimeout(timer)
  }, [onComplete, reducedMotion])

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, transition: { duration: reducedMotion ? 0.1 : 0.4, ease: 'easeOut' } }}
          className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-[#050711] text-slate-100"
          aria-label="Loading portfolio"
          role="status"
        >
          <div className="relative flex flex-col items-center gap-5">
            <motion.div
              initial={reducedMotion ? false : { scale: 0.85, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.35, ease: 'easeOut' }}
              className="relative flex h-20 w-20 items-center justify-center rounded-2xl border border-purple-500/40 bg-slate-900/80 shadow-[0_0_40px_rgba(139,92,246,0.3)]"
            >
              <span className="font-display text-3xl font-bold tracking-tight cms-gradient-text">
                {logoText}
              </span>
            </motion.div>

            <div className="w-44 overflow-hidden rounded-full bg-slate-800/80 h-1">
              <motion.div
                initial={{ x: '-100%' }}
                animate={{ x: '0%' }}
                transition={{ duration: reducedMotion ? 0.1 : 0.65, ease: 'easeInOut' }}
                className="h-full w-full rounded-full bg-gradient-to-r from-purple-500 via-blue-500 to-cyan-400"
              />
            </div>

            <p className="font-mono text-xs tracking-widest uppercase text-slate-400">
              Initializing Workspace
            </p>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
