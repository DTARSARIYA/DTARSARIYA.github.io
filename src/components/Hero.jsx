import { useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { ArrowRight, FolderGit2, Github, Linkedin, Sparkles, Terminal } from 'lucide-react'
import { usePortfolio } from '../context/PortfolioContext'
import { usePrefersReducedMotion } from '../hooks/useReducedMotion'
import InteractiveDeveloperCard from './InteractiveDeveloperCard'

export default function Hero({ onNotify, onOpenCommandPalette }) {
  const { profile } = usePortfolio()
  const heroRef = useRef(null)
  const reducedMotion = usePrefersReducedMotion()

  const roles = profile?.animatedRoles?.length
    ? profile.animatedRoles
    : [profile?.title || 'Full Stack Web Developer']

  const [roleIndex, setRoleIndex] = useState(0)
  const [typedText, setTypedText] = useState(roles[0])
  const [isDeleting, setIsDeleting] = useState(false)

  useEffect(() => {
    setRoleIndex(0)
    setTypedText(roles[0] || '')
    setIsDeleting(false)
  }, [profile?.animatedRoles])

  useEffect(() => {
    const currentRole = roles[roleIndex % roles.length] || ''

    if (reducedMotion) {
      setTypedText(currentRole)
      return
    }

    let timeout
    if (!isDeleting && typedText === currentRole) {
      timeout = setTimeout(() => setIsDeleting(true), 1750)
    } else if (isDeleting && typedText === '') {
      setIsDeleting(false)
      setRoleIndex((prev) => (prev + 1) % roles.length)
    } else {
      const speed = isDeleting ? 35 : 65
      timeout = setTimeout(() => {
        setTypedText((prev) =>
          isDeleting
            ? currentRole.slice(0, prev.length - 1)
            : currentRole.slice(0, prev.length + 1)
        )
      }, speed)
    }

    return () => clearTimeout(timeout)
  }, [typedText, isDeleting, roleIndex, roles, reducedMotion])

  useEffect(() => {
    if (reducedMotion || !heroRef.current) return
    const ctx = gsap.context(() => {
      gsap.from('.hero-stagger', {
        y: 22,
        opacity: 0,
        duration: 0.65,
        stagger: 0.08,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
      })
    }, heroRef)
    return () => ctx.revert()
  }, [reducedMotion])

  if (!profile) return null

  const scrollTo = (id) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' })
  }

  const handleSocialClick = (e, url, label) => {
    if (!url) {
      e.preventDefault()
      onNotify?.(`${label} URL is not configured yet in the Admin Dashboard.`)
    }
  }

  return (
    <section
      id="home"
      ref={heroRef}
      className="relative pt-10 pb-20 sm:pt-16 sm:pb-28 lg:pt-20 lg:pb-32 overflow-hidden"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-10 items-center">
          <div className="lg:col-span-7 space-y-6">
            {profile.availability?.active && profile.availability?.label && (
              <div className="hero-stagger inline-flex items-center gap-2.5 rounded-full border border-purple-500/30 bg-purple-500/10 px-4 py-1.5 text-xs sm:text-sm font-medium text-purple-700 dark:text-purple-200 backdrop-blur-md">
                <span className="relative flex h-2.5 w-2.5">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                  <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-400" />
                </span>
                <span>{profile.availability.label}</span>
              </div>
            )}

            <div className="hero-stagger space-y-3">
              <p className="font-mono text-xs sm:text-sm uppercase tracking-widest text-cyan-600 dark:text-cyan-300 flex items-center gap-2">
                <Terminal className="h-4 w-4" />
                Welcome to my digital workspace
              </p>
              <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-slate-900 dark:text-white leading-[1.1]">
                Hi, I&apos;m{' '}
                <span className="cms-gradient-text">{profile.name}</span>
              </h1>
            </div>

            <div className="hero-stagger flex items-center gap-2 min-h-[2.25rem]">
              <span className="font-mono text-lg sm:text-2xl font-semibold text-slate-800 dark:text-slate-100">
                {typedText}
              </span>
              <span
                className="inline-block h-6 w-[2.5px] bg-cyan-400 animate-pulse"
                aria-hidden="true"
              />
            </div>

            <p className="hero-stagger max-w-2xl text-base sm:text-lg text-slate-600 dark:text-slate-300 leading-relaxed">
              {profile.heroIntro}
            </p>

            <div className="hero-stagger flex flex-wrap items-center gap-3.5 pt-2">
              <button
                type="button"
                onClick={() => scrollTo('contact')}
                className="group inline-flex items-center gap-2 rounded-2xl cms-gradient-bg px-6 py-3.5 text-sm sm:text-base font-semibold text-white shadow-[0_10px_30px_-8px_rgba(124,58,237,0.55)] hover:shadow-[0_14px_34px_-6px_rgba(34,211,238,0.5)] transition-all"
              >
                <span>Let&apos;s Work Together</span>
                <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
              </button>

              <button
                type="button"
                onClick={() => scrollTo('projects')}
                className="inline-flex items-center gap-2 rounded-2xl border border-slate-300 dark:border-slate-700 bg-white/75 dark:bg-slate-900/75 px-6 py-3.5 text-sm sm:text-base font-semibold text-slate-800 dark:text-slate-100 hover:border-purple-500/60 hover:bg-purple-500/5 transition-all backdrop-blur-md"
              >
                <FolderGit2 className="h-4 w-4 text-purple-500 dark:text-cyan-300" />
                <span>Explore My Projects</span>
              </button>
            </div>

            <div className="hero-stagger flex flex-wrap items-center gap-4 pt-3">
              <div className="flex items-center gap-2.5">
                <a
                  href={profile.socials?.githubUrl || '#github-setup'}
                  target={profile.socials?.githubUrl ? '_blank' : undefined}
                  rel={profile.socials?.githubUrl ? 'noopener noreferrer' : undefined}
                  onClick={(e) => handleSocialClick(e, profile.socials?.githubUrl, 'GitHub')}
                  aria-label="GitHub Profile"
                  className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-300/80 dark:border-slate-700/80 bg-white/70 dark:bg-slate-900/70 text-slate-700 dark:text-slate-200 hover:border-purple-500/70 hover:text-purple-600 dark:hover:text-cyan-300 transition-colors"
                >
                  <Github className="h-4 w-4" />
                </a>

                <a
                  href={profile.socials?.linkedinUrl || '#linkedin-setup'}
                  target={profile.socials?.linkedinUrl ? '_blank' : undefined}
                  rel={profile.socials?.linkedinUrl ? 'noopener noreferrer' : undefined}
                  onClick={(e) => handleSocialClick(e, profile.socials?.linkedinUrl, 'LinkedIn')}
                  aria-label="LinkedIn Profile"
                  className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-300/80 dark:border-slate-700/80 bg-white/70 dark:bg-slate-900/70 text-slate-700 dark:text-slate-200 hover:border-blue-500/70 hover:text-blue-600 dark:hover:text-cyan-300 transition-colors"
                >
                  <Linkedin className="h-4 w-4" />
                </a>
              </div>

              <span className="hidden sm:inline-block h-5 w-px bg-slate-300 dark:bg-slate-800" />

              <button
                type="button"
                onClick={onOpenCommandPalette}
                className="inline-flex items-center gap-1.5 text-xs font-mono text-slate-500 dark:text-slate-400 hover:text-purple-600 dark:hover:text-cyan-300 transition-colors"
              >
                <Sparkles className="h-3.5 w-3.5 text-purple-500" />
                Press Ctrl+K for quick command palette
              </button>
            </div>
          </div>

          <div className="lg:col-span-5 relative flex items-center justify-center">
            <div
              className="pointer-events-none absolute h-72 w-72 sm:h-96 sm:w-96 rounded-full border border-dashed border-purple-500/25 dark:border-purple-400/20 animate-[spin_28s_linear_infinite]"
              aria-hidden="true"
            />
            <div
              className="pointer-events-none absolute h-56 w-56 sm:h-72 sm:w-72 rounded-full border border-cyan-400/20 animate-[spin_20s_linear_infinite_reverse]"
              aria-hidden="true"
            />
            <div className="relative z-10 w-full animate-float-slow">
              <InteractiveDeveloperCard />
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
