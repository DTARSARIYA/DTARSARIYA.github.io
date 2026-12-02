import { useRef, useState } from 'react'
import { Briefcase, Code2, GraduationCap, MapPin, Sparkles } from 'lucide-react'
import { portfolioData } from '../data/portfolio'
import { usePrefersReducedMotion } from '../hooks/useReducedMotion'

const CARD_TECH_BADGES = ['React.js', 'Node.js', 'Express.js', 'MongoDB', 'JavaScript']

export default function InteractiveDeveloperCard() {
  const cardRef = useRef(null)
  const reducedMotion = usePrefersReducedMotion()
  const [tilt, setTilt] = useState({ rotateX: 0, rotateY: 0, glowX: 50, glowY: 50 })

  const handleMouseMove = (e) => {
    if (reducedMotion || !cardRef.current) return
    const rect = cardRef.current.getBoundingClientRect()
    const x = e.clientX - rect.left
    const y = e.clientY - rect.top
    const centerX = rect.width / 2
    const centerY = rect.height / 2

    const rotateY = ((x - centerX) / centerX) * 10
    const rotateX = -((y - centerY) / centerY) * 10

    setTilt({
      rotateX,
      rotateY,
      glowX: (x / rect.width) * 100,
      glowY: (y / rect.height) * 100,
    })
  }

  const handleMouseLeave = () => {
    setTilt({ rotateX: 0, rotateY: 0, glowX: 50, glowY: 50 })
  }

  return (
    <div
      className="perspective-[1100px] w-full max-w-md mx-auto"
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
    >
      {/* Animated gradient border wrapper */}
      <div
        ref={cardRef}
        style={{
          transform: `rotateX(${tilt.rotateX}deg) rotateY(${tilt.rotateY}deg)`,
          transition: tilt.rotateX === 0 && tilt.rotateY === 0 ? 'transform 0.45s ease-out' : 'transform 0.08s linear',
        }}
        className="relative rounded-3xl p-[1.5px] bg-gradient-to-br from-purple-500 via-blue-500 to-cyan-400 animate-gradient-border shadow-[0_24px_70px_-20px_rgba(124,58,237,0.45)]"
      >
        <div className="relative overflow-hidden rounded-[22px] bg-white/90 dark:bg-[#090d1d]/95 p-6 sm:p-7 backdrop-blur-xl">
          {/* Interactive specular highlight */}
          <div
            className="pointer-events-none absolute inset-0 opacity-50 transition-opacity duration-300"
            style={{
              background: `radial-gradient(circle at ${tilt.glowX}% ${tilt.glowY}%, rgba(34, 211, 238, 0.16), transparent 55%)`,
            }}
          />

          {/* Top Bar */}
          <div className="relative flex items-center justify-between">
            <div className="flex items-center gap-3.5">
              {portfolioData.profileImage ? (
                <div className="relative h-14 w-14 shrink-0 rounded-2xl p-[1.5px] bg-gradient-to-br from-purple-500 via-blue-500 to-cyan-400 shadow-lg">
                  <img
                    src={portfolioData.profileImage}
                    alt={portfolioData.name}
                    className="h-full w-full rounded-[14px] object-cover object-top"
                  />
                </div>
              ) : (
                <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-purple-600 via-blue-600 to-cyan-500 text-lg font-display font-bold text-white shadow-lg">
                  {portfolioData.brandLogo}
                </div>
              )}
              <div>
                <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white leading-tight">
                  {portfolioData.name}
                </h3>
                <p className="font-mono text-xs text-purple-600 dark:text-cyan-300">
                  @DTARSARIYA
                </p>
              </div>
            </div>
            <span className="inline-flex items-center gap-1 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-1 font-mono text-[11px] font-medium text-emerald-600 dark:text-emerald-300">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
              Active
            </span>
          </div>

          {/* Code-like identity snippet */}
          <div className="relative mt-5 rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-slate-100/80 dark:bg-slate-950/75 p-4 font-mono text-xs leading-relaxed text-slate-700 dark:text-slate-300">
            <div>
              <span className="text-purple-600 dark:text-purple-400">const</span>{' '}
              <span className="text-blue-600 dark:text-cyan-300">developer</span>{' '}
              <span className="text-slate-500">=</span> {'{'}
            </div>
            <div className="pl-4">
              <span className="text-slate-500">role:</span>{' '}
              <span className="text-emerald-600 dark:text-emerald-300">'Full Stack Aspirant'</span>,
            </div>
            <div className="pl-4">
              <span className="text-slate-500">intern:</span>{' '}
              <span className="text-emerald-600 dark:text-emerald-300">'Firevy.co'</span>,
            </div>
            <div className="pl-4">
              <span className="text-slate-500">focus:</span>{' '}
              <span className="text-amber-600 dark:text-amber-300">['MERN', 'REST APIs']</span>
            </div>
            <div>{'}'};</div>
          </div>

          {/* Details */}
          <div className="relative mt-5 space-y-2.5 text-xs sm:text-sm text-slate-600 dark:text-slate-300">
            <div className="flex items-center gap-2.5">
              <Briefcase className="h-4 w-4 text-purple-500 shrink-0" />
              <span>{portfolioData.experience[0].role} at {portfolioData.experience[0].company}</span>
            </div>
            <div className="flex items-center gap-2.5">
              <GraduationCap className="h-4 w-4 text-blue-500 shrink-0" />
              <span>BCA • Sutex Bank College</span>
            </div>
            <div className="flex items-center gap-2.5">
              <MapPin className="h-4 w-4 text-cyan-500 shrink-0" />
              <span>{portfolioData.location}</span>
            </div>
          </div>

          {/* Tech Badges */}
          <div className="relative mt-5 pt-4 border-t border-slate-200/80 dark:border-slate-800">
            <div className="flex items-center justify-between mb-2.5">
              <span className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-wider text-slate-500 dark:text-slate-400">
                <Code2 className="h-3.5 w-3.5 text-purple-400" />
                Core Stack
              </span>
              <span className="inline-flex items-center gap-1 font-mono text-[11px] text-cyan-600 dark:text-cyan-300">
                <Sparkles className="h-3 w-3" />
                3D Tilt
              </span>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {CARD_TECH_BADGES.map((tech) => (
                <span
                  key={tech}
                  className="rounded-lg border border-slate-200 dark:border-slate-700/80 bg-slate-100/90 dark:bg-slate-900/90 px-2.5 py-1 font-mono text-[11px] font-medium text-slate-700 dark:text-slate-200 hover:border-purple-500/60 transition-colors"
                >
                  {tech}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
