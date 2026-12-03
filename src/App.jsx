import { Suspense, lazy, useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { BrowserRouter, Route, Routes } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { AlertCircle, RefreshCw, Sparkles } from 'lucide-react'
import { useTheme } from './hooks/useTheme'
import { useActiveSection } from './hooks/useActiveSection'
import { AuthProvider } from './context/AuthContext'
import { PortfolioProvider, usePortfolio } from './context/PortfolioContext'
import LoadingScreen from './components/LoadingScreen'
import BackgroundCanvas from './components/BackgroundCanvas'
import ScrollProgress from './components/ScrollProgress'
import Navbar from './components/Navbar'
import Hero from './components/Hero'
import About from './components/About'
import Skills from './components/Skills'
import Projects from './components/Projects'
import Experience from './components/Experience'
import Footer from './components/Footer'
import CommandPalette from './components/CommandPalette'
import ResumeModal from './components/ResumeModal'
import NotFound from './components/NotFound'
import AdminLogin from './pages/admin/AdminLogin'
import AdminDashboard from './pages/admin/AdminDashboard'

const GitHubStats = lazy(() => import('./components/GitHubStats'))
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
  const {
    profile,
    orderedSections,
    loading,
    error,
    refetchPortfolio,
  } = usePortfolio()

  const visibleSectionIds = useMemo(
    () => orderedSections.filter((s) => s.visible !== false).map((s) => s.id),
    [orderedSections]
  )
  const activeSection = useActiveSection(visibleSectionIds)

  const [commandOpen, setCommandOpen] = useState(false)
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

  const renderSectionById = (id) => {
    switch (id) {
      case 'home':
        return (
          <Hero
            key="home"
            onNotify={showToast}
            onOpenCommandPalette={() => setCommandOpen(true)}
          />
        )
      case 'about':
        return <About key="about" />
      case 'skills':
        return <Skills key="skills" />
      case 'projects':
        return (
          <Projects
            key="projects"
            externalSelectedProjectId={selectedProjectId}
            onClearExternalProject={() => setSelectedProjectId(null)}
            onNotify={showToast}
          />
        )
      case 'experience':
        return <Experience key="experience" />
      case 'github':
        return (
          <Suspense key="github" fallback={<SectionFallback />}>
            <GitHubStats />
          </Suspense>
        )
      case 'contact':
        return (
          <Suspense key="contact" fallback={<SectionFallback />}>
            <Contact onNotify={showToast} />
          </Suspense>
        )
      default:
        return null
    }
  }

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
        {loading && !profile ? (
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-20 space-y-8">
            <div className="glass-card rounded-3xl h-80 animate-pulse" />
            <div className="glass-card rounded-3xl h-52 animate-pulse" />
          </div>
        ) : error && !profile ? (
          <div className="mx-auto max-w-2xl px-4 py-24">
            <div className="glass-card-strong glow-border rounded-3xl p-8 text-center space-y-4">
              <AlertCircle className="h-10 w-10 text-amber-400 mx-auto" />
              <h2 className="font-display text-2xl font-bold text-slate-900 dark:text-white">
                Unable to load portfolio data
              </h2>
              <p className="text-sm text-slate-600 dark:text-slate-300">{error}</p>
              <button
                type="button"
                onClick={refetchPortfolio}
                className="inline-flex items-center gap-2 rounded-xl cms-gradient-bg px-5 py-2.5 text-sm font-semibold text-white"
              >
                <RefreshCw className="h-4 w-4" />
                Retry Connection
              </button>
            </div>
          </div>
        ) : (
          orderedSections
            .filter((sec) => sec.visible !== false)
            .map((sec) => renderSectionById(sec.id))
        )}
      </main>

      <Footer onBrandSecretClick={handleBrandSecretClick} onNotify={showToast} />

      <CommandPalette
        open={commandOpen}
        onClose={() => setCommandOpen(false)}
        theme={theme}
        onToggleTheme={toggleTheme}
        onOpenResume={handleOpenResume}
        onSelectProject={(id) => setSelectedProjectId(id)}
      />

      <ResumeModal open={resumeOpen} onClose={() => setResumeOpen(false)} />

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
  const { theme, toggleTheme, syncDefaultTheme } = useTheme()

  return (
    <BrowserRouter basename={import.meta.env.BASE_URL}>
      <AuthProvider>
        <PortfolioProvider onSyncDefaultTheme={syncDefaultTheme}>
          <LoadingScreen />
          <BackgroundCanvas theme={theme} />

          <Routes>
            <Route
              path="/"
              element={<PortfolioHome theme={theme} toggleTheme={toggleTheme} />}
            />
            <Route path="/admin/login" element={<AdminLogin />} />
            <Route
              path="/admin"
              element={<AdminDashboard theme={theme} onToggleTheme={toggleTheme} />}
            />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </PortfolioProvider>
      </AuthProvider>
    </BrowserRouter>
  )
}
