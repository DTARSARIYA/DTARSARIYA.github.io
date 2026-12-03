import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Command, FileDown, Menu, X } from 'lucide-react'
import { usePortfolio } from '../context/PortfolioContext'
import ThemeToggle from './ThemeToggle'

export default function Navbar({
  activeSection,
  theme,
  onToggleTheme,
  onOpenCommandPalette,
  onOpenResume,
  onBrandSecretClick,
}) {
  const { profile, settings, orderedSections } = usePortfolio()
  const [mobileOpen, setMobileOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)

  const navLinks = orderedSections.filter((s) => s.visible !== false)
  const logoText = settings?.logoText || profile?.brandLogo || 'DT.'
  const showResume = profile?.resume?.showResumeButton !== false

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  const scrollToSection = (id) => {
    setMobileOpen(false)
    const el = document.getElementById(id)
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }
  }

  return (
    <header
      className={`sticky top-0 z-40 transition-all duration-300 ${
        scrolled
          ? 'border-b border-slate-200/70 dark:border-slate-800/80 bg-white/80 dark:bg-[#050711]/80 backdrop-blur-xl shadow-sm'
          : 'bg-transparent'
      }`}
    >
      <nav
        className="mx-auto flex max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8 h-16 sm:h-18"
        aria-label="Primary Navigation"
      >
        <a
          href="#home"
          onClick={(e) => {
            e.preventDefault()
            scrollToSection('home')
            onBrandSecretClick?.()
          }}
          className="group flex items-center gap-2 font-display text-2xl font-bold tracking-tight"
          aria-label={`${profile?.name || 'Portfolio'} Home`}
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-purple-500/40 bg-purple-500/10 text-base font-bold cms-gradient-text group-hover:border-cyan-400/70 transition-colors">
            {logoText}
          </span>
          <span className="hidden sm:inline text-sm font-mono font-medium text-slate-600 dark:text-slate-300 group-hover:text-slate-900 dark:group-hover:text-white transition-colors">
            darshan.dev
          </span>
        </a>

        <ul className="hidden lg:flex items-center gap-1 rounded-full border border-slate-200/80 dark:border-slate-800/90 bg-white/60 dark:bg-slate-900/60 px-2 py-1 backdrop-blur-md">
          {navLinks.map((link) => {
            const isActive = activeSection === link.id
            return (
              <li key={link.id}>
                <a
                  href={`#${link.id}`}
                  onClick={(e) => {
                    e.preventDefault()
                    scrollToSection(link.id)
                  }}
                  className={`relative block rounded-full px-3.5 py-1.5 text-sm font-medium transition-colors ${
                    isActive
                      ? 'text-white'
                      : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="active-nav-pill"
                      transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                      className="absolute inset-0 -z-10 rounded-full cms-gradient-bg shadow-[0_0_16px_rgba(139,92,246,0.4)]"
                    />
                  )}
                  {link.label}
                </a>
              </li>
            )
          })}
        </ul>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onOpenCommandPalette}
            aria-label="Open Command Palette (Ctrl+K)"
            className="hidden md:inline-flex items-center gap-2 rounded-xl border border-slate-300/70 dark:border-slate-700/80 bg-white/70 dark:bg-slate-900/70 px-3 py-1.5 text-xs font-mono text-slate-600 dark:text-slate-300 hover:border-purple-500/60 hover:text-slate-900 dark:hover:text-white transition-colors"
          >
            <Command className="h-3.5 w-3.5 text-purple-500" />
            <span>K</span>
          </button>

          <ThemeToggle theme={theme} onToggle={onToggleTheme} />

          {showResume && (
            <button
              type="button"
              onClick={onOpenResume}
              className="hidden sm:inline-flex items-center gap-1.5 rounded-xl cms-gradient-bg px-3.5 py-2 text-xs sm:text-sm font-semibold text-white shadow-[0_4px_20px_rgba(124,58,237,0.3)] hover:opacity-95 transition-opacity"
            >
              <FileDown className="h-4 w-4" />
              <span>Resume</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            className="flex lg:hidden h-9 w-9 items-center justify-center rounded-xl border border-slate-300/60 dark:border-slate-700/80 bg-white/70 dark:bg-slate-900/70 text-slate-700 dark:text-slate-200"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </nav>

      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.22 }}
            className="overflow-hidden border-b border-slate-200 dark:border-slate-800 bg-white/95 dark:bg-[#070a17]/95 backdrop-blur-xl lg:hidden"
          >
            <div className="mx-auto max-w-7xl px-4 py-4 space-y-2">
              {navLinks.map((link) => {
                const isActive = activeSection === link.id
                return (
                  <a
                    key={link.id}
                    href={`#${link.id}`}
                    onClick={(e) => {
                      e.preventDefault()
                      scrollToSection(link.id)
                    }}
                    className={`flex items-center justify-between rounded-xl px-4 py-2.5 text-sm font-medium transition-colors ${
                      isActive
                        ? 'cms-gradient-bg text-white'
                        : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/70'
                    }`}
                  >
                    <span>{link.label}</span>
                    {isActive && <span className="h-2 w-2 rounded-full bg-cyan-300" />}
                  </a>
                )
              })}

              <div className="pt-2 flex items-center gap-2">
                {showResume && (
                  <button
                    type="button"
                    onClick={() => {
                      setMobileOpen(false)
                      onOpenResume()
                    }}
                    className="flex-1 inline-flex items-center justify-center gap-2 rounded-xl cms-gradient-bg px-4 py-2.5 text-sm font-semibold text-white"
                  >
                    <FileDown className="h-4 w-4" />
                    <span>Resume</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => {
                    setMobileOpen(false)
                    onOpenCommandPalette()
                  }}
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-300 dark:border-slate-700 px-4 py-2.5 text-sm font-mono text-slate-700 dark:text-slate-200"
                >
                  <Command className="h-4 w-4 text-purple-500" />
                  <span>Menu</span>
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  )
}
