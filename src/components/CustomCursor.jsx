import { useEffect, useState } from 'react'
import { motion, useSpring } from 'framer-motion'
import { usePrefersReducedMotion } from '../hooks/useReducedMotion'

export default function CustomCursor() {
  const reducedMotion = usePrefersReducedMotion()
  const [enabled, setEnabled] = useState(false)
  const [visible, setVisible] = useState(false)
  const [hoveringInteractive, setHoveringInteractive] = useState(false)
  const [clicking, setClicking] = useState(false)

  const cursorX = useSpring(-100, { stiffness: 500, damping: 38, mass: 0.4 })
  const cursorY = useSpring(-100, { stiffness: 500, damping: 38, mass: 0.4 })
  const ringX = useSpring(-100, { stiffness: 220, damping: 28, mass: 0.6 })
  const ringY = useSpring(-100, { stiffness: 220, damping: 28, mass: 0.6 })

  useEffect(() => {
    if (typeof window === 'undefined' || reducedMotion) return
    const isFinePointer = window.matchMedia('(pointer: fine)').matches
    if (!isFinePointer) return

    setEnabled(true)
    document.body.classList.add('custom-cursor-enabled')

    const onMove = (e) => {
      cursorX.set(e.clientX)
      cursorY.set(e.clientY)
      ringX.set(e.clientX)
      ringY.set(e.clientY)
      setVisible(true)

      const target = e.target
      if (target instanceof Element) {
        const interactive = target.closest('a, button, input, textarea, select, [role="button"], [data-cursor="pointer"]')
        setHoveringInteractive(Boolean(interactive))
      }
    }

    const onLeave = () => setVisible(false)
    const onDown = () => setClicking(true)
    const onUp = () => setClicking(false)

    window.addEventListener('mousemove', onMove, { passive: true })
    document.addEventListener('mouseleave', onLeave)
    window.addEventListener('mousedown', onDown)
    window.addEventListener('mouseup', onUp)

    return () => {
      document.body.classList.remove('custom-cursor-enabled')
      window.removeEventListener('mousemove', onMove)
      document.removeEventListener('mouseleave', onLeave)
      window.removeEventListener('mousedown', onDown)
      window.removeEventListener('mouseup', onUp)
    }
  }, [reducedMotion, cursorX, cursorY, ringX, ringY])

  if (!enabled || !visible) return null

  return (
    <div className="pointer-events-none fixed inset-0 z-[90]" aria-hidden="true">
      {/* Outer ring */}
      <motion.div
        style={{ x: ringX, y: ringY }}
        animate={{
          scale: clicking ? 0.85 : hoveringInteractive ? 1.55 : 1,
          borderColor: hoveringInteractive ? 'rgba(34, 211, 238, 0.85)' : 'rgba(168, 85, 247, 0.6)',
        }}
        transition={{ duration: 0.15 }}
        className="fixed -top-4 -left-4 h-8 w-8 rounded-full border-2 bg-purple-500/5 backdrop-blur-[1px]"
      />
      {/* Center dot */}
      <motion.div
        style={{ x: cursorX, y: cursorY }}
        animate={{
          scale: clicking ? 1.4 : hoveringInteractive ? 0.5 : 1,
        }}
        className="fixed -top-1 -left-1 h-2 w-2 rounded-full bg-cyan-400 shadow-[0_0_10px_rgba(34,211,238,0.9)]"
      />
    </div>
  )
}
