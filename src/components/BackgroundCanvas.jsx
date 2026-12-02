import { useEffect, useRef } from 'react'
import { usePrefersReducedMotion } from '../hooks/useReducedMotion'

export default function BackgroundCanvas({ theme }) {
  const canvasRef = useRef(null)
  const reducedMotion = usePrefersReducedMotion()

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas || reducedMotion) return

    const ctx = canvas.getContext('2d')
    if (!ctx) return

    let animationId
    let particles = []

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      canvas.width = window.innerWidth * dpr
      canvas.height = window.innerHeight * dpr
      canvas.style.width = `${window.innerWidth}px`
      canvas.style.height = `${window.innerHeight}px`
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)

      const count = window.innerWidth < 768 ? 22 : 42
      particles = Array.from({ length: count }, () => ({
        x: Math.random() * window.innerWidth,
        y: Math.random() * window.innerHeight,
        vx: (Math.random() - 0.5) * 0.25,
        vy: (Math.random() - 0.5) * 0.25,
        radius: Math.random() * 1.6 + 0.7,
        alpha: Math.random() * 0.45 + 0.15,
      }))
    }

    const render = () => {
      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight)

      const dotColor = theme === 'dark' ? '168, 85, 247' : '99, 102, 241'
      const cyanColor = theme === 'dark' ? '34, 211, 238' : '37, 99, 235'

      particles.forEach((p, idx) => {
        p.x += p.vx
        p.y += p.vy

        if (p.x < 0) p.x = window.innerWidth
        if (p.x > window.innerWidth) p.x = 0
        if (p.y < 0) p.y = window.innerHeight
        if (p.y > window.innerHeight) p.y = 0

        ctx.beginPath()
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2)
        ctx.fillStyle = `rgba(${idx % 3 === 0 ? cyanColor : dotColor}, ${p.alpha})`
        ctx.fill()
      })

      animationId = requestAnimationFrame(render)
    }

    resize()
    render()

    window.addEventListener('resize', resize)
    return () => {
      cancelAnimationFrame(animationId)
      window.removeEventListener('resize', resize)
    }
  }, [theme, reducedMotion])

  return (
    <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden" aria-hidden="true">
      {/* Subtle grid pattern */}
      <div className="bg-grid-pattern absolute inset-0 opacity-80" />

      {/* Ambient radial gradients */}
      <div className="absolute -top-40 -left-32 h-[30rem] w-[30rem] rounded-full bg-purple-600/15 blur-[130px] dark:bg-purple-600/20" />
      <div className="absolute top-1/3 -right-40 h-[28rem] w-[28rem] rounded-full bg-blue-600/10 blur-[130px] dark:bg-blue-600/18" />
      <div className="absolute -bottom-40 left-1/3 h-[26rem] w-[26rem] rounded-full bg-cyan-500/10 blur-[130px] dark:bg-cyan-500/15" />

      {!reducedMotion && (
        <canvas ref={canvasRef} className="absolute inset-0 h-full w-full opacity-75" />
      )}
    </div>
  )
}
