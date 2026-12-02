import { Suspense, lazy, useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { BrowserRouter, Route, Routes } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { Sparkles } from 'lucide-react'
import { portfolioData } from './data/portfolio'
import { useTheme } from './hooks/useTheme'
import { useActiveSection } from './hooks/useActiveSection'
import LoadingScreen from './components/LoadingScreen'
import BackgroundCanvas from './components/BackgroundCanvas'
import CustomCursor from './components/CustomCursor'
import ScrollProgress from './components/ScrollProgress'
import Navbar from './components/Navbar'
import Hero from './components/Hero'
import About from './components/About'
import Skills from './components/Skills'
import Projects from './components/Projects'
import Experience from './components/Experience'
import Footer from './components/Footer'
import CommandPalette from './components/CommandPalette'
import AIAssistant from './components/AIAssistant'
import ResumeModal from './components/ResumeModal'
import NotFound from './components/NotFound'

// Lazy load heavier interactive sections below the fold
const GitHubStats = lazy(() => import('./components/GitHubStats'))
const DeveloperTerminal = lazy(() => import('./components/DeveloperTerminal'))
const Contact = lazy(() => import('./components/Contact'))

const KONAMI_SEQUENCE = [
  'ArrowUp',
  'ArrowUp',
  'ArrowDown',
  'ArrowDown',
  'ArrowLeft',
  'ArrowRight',
  'ArrowLeft',
  'ArrowRight',
  'b',
  'a',
]

function SectionFallback() {
  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-16">
      <div className="glass-card rounded-3xl h-48 animate-pulse" />
    </div>
  )
}

function PortfolioHome({ theme, toggleTheme }) {
  const sectionIds = useMemo(
    () => portfolioData.navLinks.map((n) => n.id),
    []
  )
  const activeSection = useActiveSection(sectionIds)

  const [commandOpen, setCommandOpen] = useState(false)
  const [assistantOpen, setAssistantOpen] = useState(false)
  const [resumeOpen, setResumeOpen] = useState(false)
  const [selectedProjectId, setSelectedProjectId] = useState(null)
  const [toast, setToast] = useState('')
  const [easterEggActive, setEasterEggActive] = useState(false)

  const secretClickCount = useRef(0)
  const konamiProgress = useRef(0)
  const toastTimer = useRef(null)

  const showToast = useCallback((msg) => {
    setToast(msg)
    if (toastTimer.current) clearTimeout(toastTimer.current)
    toastTimer.current = setTimeout(() => setToast(''), 4200)
  }, [])

  const triggerEasterEgg = useCallback(() => {
    setEasterEggActive(true)
    showToast('Developer Mode Unlocked! Thanks for exploring Darshan’s portfolio.')
    setTimeout(() => setEasterEggActive(false), 6000)
  }, [showToast])

  const handleBrandSecretClick = useCallback(() => {
    secretClickCount.current += 1
    if (secretClickCount.current >= 5) {
      secretClickCount.current = 0
      triggerEasterEgg()
    }
  }, [triggerEasterEgg])

  const handleOpenResume = useCallback(() => {
    setResumeOpen(true)
  }, [])

  // Keyboard shortcuts: Ctrl+K / Cmd+K for Command Palette + Konami Code Easter Egg
  useEffect(() => {
    const onKeyDown = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        setCommandOpen((prev) => !prev)
        return
      }

      const expected = KONAMI_SEQUENCE[konamiProgress.current]
      if (e.key === expected || e.key.toLowerCase() === expected) {
        konamiProgress.current += 1
        if (konamiProgress.current === KONAMI_SEQUENCE.length) {
          konamiProgress.current = 0
          triggerEasterEgg()
        }
      } else {
        konamiProgress.current = 0
      }
    }

    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [triggerEasterEgg])

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.35 }}
      className={`min-h-screen relative ${easterEggActive ? 'ring-2 ring-inset ring-cyan-400/50' : ''}`}
    >
      <ScrollProgress />
      <Navbar
        activeSection={activeSection}
        theme={theme}
        onToggleTheme={toggleTheme}
        onOpenCommandPalette={() => setCommandOpen(true)}
        onOpenResume={handleOpenResume}
        onBrandSecretClick={handleBrandSecretClick}
      />

      <main>
        <Hero onNotify={showToast} />
        <About />
        <Skills />
        <Projects
          externalSelectedProjectId={selectedProjectId}
          onClearExternalProject={() => setSelectedProjectId(null)}
          onNotify={showToast}
        />
        <Experience />
        <Suspense fallback={<SectionFallback />}>
          <GitHubStats />
          <DeveloperTerminal />
          <Contact onNotify={showToast} />
        </Suspense>
      </main>

      <Footer onBrandSecretClick={handleBrandSecretClick} onNotify={showToast} />

      <AIAssistant
        open={assistantOpen}
        onToggle={() => setAssistantOpen((prev) => !prev)}
      />

      <CommandPalette
        open={commandOpen}
        onClose={() => setCommandOpen(false)}
        theme={theme}
        onToggleTheme={toggleTheme}
        onOpenResume={handleOpenResume}
        onSelectProject={(id) => setSelectedProjectId(id)}
        onOpenAssistant={() => setAssistantOpen(true)}
      />

      <ResumeModal open={resumeOpen} onClose={() => setResumeOpen(false)} />

      {/* Global Toast Notification */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            role="status"
            className="fixed bottom-5 left-5 z-50 max-w-sm rounded-2xl border border-purple-500/40 bg-slate-900/95 px-4 py-3 text-xs sm:text-sm text-slate-100 shadow-2xl backdrop-blur-md flex items-center gap-2.5"
          >
            <Sparkles className="h-4 w-4 text-cyan-400 shrink-0" />
            <span>{toast}</span>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  )
}

export default function App() {
  const { theme, toggleTheme } = useTheme()

  return (
    <BrowserRouter basename={import.meta.env.BASE_URL}>
      <LoadingScreen />
      <BackgroundCanvas theme={theme} />
      <CustomCursor />

      <Routes>
        <Route
          path="/"
          element={<PortfolioHome theme={theme} toggleTheme={toggleTheme} />}
        />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </BrowserRouter>
  )
}
