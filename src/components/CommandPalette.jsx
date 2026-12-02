import { useEffect, useMemo, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import {
  Bot,
  Compass,
  FileDown,
  FolderGit2,
  Mail,
  Moon,
  Search,
  Sun,
  Terminal,
} from 'lucide-react'
import { projectsData } from '../data/projects'

export default function CommandPalette({
  open,
  onClose,
  theme,
  onToggleTheme,
  onOpenResume,
  onSelectProject,
  onOpenAssistant,
}) {
  const [query, setQuery] = useState('')
  const [activeIndex, setActiveIndex] = useState(0)
  const inputRef = useRef(null)

  const scrollTo = (id) => {
    onClose()
    setTimeout(() => {
      document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' })
    }, 60)
  }

  const actions = useMemo(() => {
    const navActions = [
      { id: 'nav-home', label: 'Go to Home', group: 'Navigation', icon: Compass, run: () => scrollTo('home') },
      { id: 'nav-about', label: 'Go to About Me', group: 'Navigation', icon: Compass, run: () => scrollTo('about') },
      { id: 'nav-skills', label: 'Go to Skills', group: 'Navigation', icon: Compass, run: () => scrollTo('skills') },
      { id: 'nav-projects', label: 'Go to Projects', group: 'Navigation', icon: FolderGit2, run: () => scrollTo('projects') },
      { id: 'nav-experience', label: 'Go to Experience', group: 'Navigation', icon: Compass, run: () => scrollTo('experience') },
      { id: 'nav-github', label: 'Go to GitHub Activity', group: 'Navigation', icon: Compass, run: () => scrollTo('github') },
      { id: 'nav-terminal', label: 'Open Developer Terminal', group: 'Navigation', icon: Terminal, run: () => scrollTo('terminal') },
      { id: 'nav-contact', label: 'Open Contact Section', group: 'Navigation', icon: Mail, run: () => scrollTo('contact') },
    ]

    const projectActions = projectsData.map((p) => ({
      id: `proj-${p.id}`,
      label: `Open Project: ${p.title}`,
      group: 'Projects',
      icon: FolderGit2,
      run: () => {
        onClose()
        scrollTo('projects')
        setTimeout(() => onSelectProject?.(p.id), 150)
      },
    }))

    const utilityActions = [
      {
        id: 'util-theme',
        label: `Switch to ${theme === 'dark' ? 'Light' : 'Dark'} Theme`,
        group: 'Actions',
        icon: theme === 'dark' ? Sun : Moon,
        run: () => {
          onToggleTheme()
          onClose()
        },
      },
      {
        id: 'util-resume',
        label: 'View / Download Resume',
        group: 'Actions',
        icon: FileDown,
        run: () => {
          onClose()
          onOpenResume()
        },
      },
      {
        id: 'util-assistant',
        label: 'Open "Ask Darshan" Assistant',
        group: 'Actions',
        icon: Bot,
        run: () => {
          onClose()
          onOpenAssistant()
        },
      },
    ]

    return [...utilityActions, ...navActions, ...projectActions]
  }, [theme, onToggleTheme, onOpenResume, onSelectProject, onOpenAssistant, onClose])

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return actions
    return actions.filter(
      (a) => a.label.toLowerCase().includes(q) || a.group.toLowerCase().includes(q)
    )
  }, [actions, query])

  useEffect(() => {
    if (open) {
      setQuery('')
      setActiveIndex(0)
      setTimeout(() => inputRef.current?.focus(), 40)
    }
  }, [open])

  useEffect(() => {
    if (!open) return
    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        e.preventDefault()
        onClose()
      } else if (e.key === 'ArrowDown') {
        e.preventDefault()
        setActiveIndex((prev) => (filtered.length ? (prev + 1) % filtered.length : 0))
      } else if (e.key === 'ArrowUp') {
        e.preventDefault()
        setActiveIndex((prev) =>
          filtered.length ? (prev - 1 + filtered.length) % filtered.length : 0
        )
      } else if (e.key === 'Enter' && filtered[activeIndex]) {
        e.preventDefault()
        filtered[activeIndex].run()
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [open, filtered, activeIndex, onClose])

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 z-50 flex items-start justify-center bg-slate-950/70 backdrop-blur-sm pt-[12vh] px-4"
          role="dialog"
          aria-modal="true"
          aria-label="Command Palette"
        >
          <motion.div
            initial={{ opacity: 0, y: -12, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -12, scale: 0.96 }}
            transition={{ duration: 0.16 }}
            onClick={(e) => e.stopPropagation()}
            className="glass-card-strong glow-border w-full max-w-xl overflow-hidden rounded-2xl shadow-2xl"
          >
            {/* Search Bar */}
            <div className="flex items-center gap-3 border-b border-slate-200/70 dark:border-slate-800 px-4 py-3.5">
              <Search className="h-4 w-4 text-purple-500" />
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value)
                  setActiveIndex(0)
                }}
                placeholder="Type a command, section, or project..."
                aria-label="Command palette search"
                className="w-full bg-transparent text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none"
              />
              <kbd className="rounded border border-slate-300 dark:border-slate-700 px-1.5 py-0.5 font-mono text-[10px] text-slate-500">
                ESC
              </kbd>
            </div>

            {/* Results List */}
            <div className="max-h-80 overflow-y-auto p-2 space-y-1">
              {filtered.length === 0 ? (
                <div className="py-8 text-center text-sm text-slate-500">
                  No matching commands found.
                </div>
              ) : (
                filtered.map((item, idx) => {
                  const Icon = item.icon
                  const isActive = idx === activeIndex
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onMouseEnter={() => setActiveIndex(idx)}
                      onClick={item.run}
                      className={`flex w-full items-center justify-between rounded-xl px-3.5 py-2.5 text-left text-sm transition-colors ${
                        isActive
                          ? 'bg-gradient-to-r from-purple-600 to-blue-600 text-white'
                          : 'text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800/70'
                      }`}
                    >
                      <span className="flex items-center gap-2.5">
                        <Icon className="h-4 w-4 shrink-0" />
                        <span>{item.label}</span>
                      </span>
                      <span
                        className={`font-mono text-[10px] uppercase ${
                          isActive ? 'text-cyan-200' : 'text-slate-400'
                        }`}
                      >
                        {item.group}
                      </span>
                    </button>
                  )
                })
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
