import { ArrowUp, Github, Linkedin, Sparkles } from 'lucide-react'
import { usePortfolio } from '../context/PortfolioContext'

export default function Footer({ onBrandSecretClick, onNotify }) {
  const { profile, settings, orderedSections } = usePortfolio()

  const navLinks = orderedSections.filter((s) => s.visible !== false)
  const logoText = settings?.logoText || profile?.brandLogo || 'DT.'

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const scrollToSection = (id) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' })
  }

  return (
    <footer className="relative border-t border-slate-200/80 dark:border-slate-800/80 bg-white/60 dark:bg-[#04060e]/80 backdrop-blur-xl">
      <div
        className="h-[2px] w-full bg-gradient-to-r from-transparent via-purple-500 via-blue-500 to-transparent opacity-60"
        aria-hidden="true"
      />

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-8">
          <div className="space-y-2">
            <button
              type="button"
              onClick={onBrandSecretClick}
              title="Click 5 times for an Easter Egg"
              className="inline-flex items-center gap-2.5 font-display text-xl font-bold"
            >
              <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-purple-500/40 bg-purple-500/10 cms-gradient-text">
                {logoText}
              </span>
              <span className="text-slate-900 dark:text-white">
                {profile?.name || 'Darshan Tarsariya'}
              </span>
            </button>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
              {profile?.title || 'Full Stack Web Developer'} • {profile?.location || 'India'}
            </p>
          </div>

          <nav aria-label="Footer Navigation" className="flex flex-wrap gap-x-5 gap-y-2">
            {navLinks.map((link) => (
              <a
                key={link.id}
                href={`#${link.id}`}
                onClick={(e) => {
                  e.preventDefault()
                  scrollToSection(link.id)
                }}
                className="text-sm text-slate-600 dark:text-slate-300 hover:text-purple-600 dark:hover:text-cyan-300 transition-colors"
              >
                {link.label}
              </a>
            ))}
          </nav>

          <div className="flex items-center gap-2.5">
            {profile?.socials?.githubUrl && (
              <a
                href={profile.socials.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="GitHub"
                className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-300/80 dark:border-slate-700/80 text-slate-700 dark:text-slate-200 hover:border-purple-500 transition-colors"
              >
                <Github className="h-4 w-4" />
              </a>
            )}
            <a
              href={profile?.socials?.linkedinUrl || '#linkedin'}
              target={profile?.socials?.linkedinUrl ? '_blank' : undefined}
              rel={profile?.socials?.linkedinUrl ? 'noopener noreferrer' : undefined}
              onClick={(e) => {
                if (!profile?.socials?.linkedinUrl) {
                  e.preventDefault()
                  onNotify?.('LinkedIn URL is not configured yet.')
                }
              }}
              aria-label="LinkedIn"
              className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-300/80 dark:border-slate-700/80 text-slate-700 dark:text-slate-200 hover:border-blue-500 transition-colors"
            >
              <Linkedin className="h-4 w-4" />
            </a>

            <button
              type="button"
              onClick={scrollToTop}
              aria-label="Back to top"
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300/80 dark:border-slate-700/80 bg-white/70 dark:bg-slate-900/70 px-3.5 py-2 text-xs font-mono text-slate-700 dark:text-slate-200 hover:border-cyan-400/60 transition-colors"
            >
              <ArrowUp className="h-3.5 w-3.5 text-cyan-400" />
              <span>Top</span>
            </button>
          </div>
        </div>

        <div className="mt-8 pt-6 border-t border-slate-200/70 dark:border-slate-800/80 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500 dark:text-slate-400">
          <p>
            &copy; {new Date().getFullYear()} {profile?.name || 'Darshan Tarsariya'}. Built with
            React.js, Vite &amp; Framer Motion.
          </p>
          <p className="inline-flex items-center gap-1.5 font-mono text-[11px]">
            <Sparkles className="h-3 w-3 text-purple-400" />
            Hint: Press <kbd className="rounded border border-slate-300 dark:border-slate-700 px-1">Ctrl+K</kbd> or try Konami Code
          </p>
        </div>
      </div>
    </footer>
  )
}
