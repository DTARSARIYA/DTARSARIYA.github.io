import { useCallback, useEffect, useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import {
  AlertCircle,
  Briefcase,
  CheckCircle2,
  ExternalLink,
  FileText,
  FolderGit2,
  GraduationCap,
  Layers,
  LayoutDashboard,
  Loader2,
  LogOut,
  Mail,
  Menu,
  Settings,
  Share2,
  User,
  X,
} from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { usePortfolio } from '../../context/PortfolioContext'
import { api } from '../../services/api'
import ThemeToggle from '../../components/ThemeToggle'
import OverviewPanel from '../../components/admin/OverviewPanel'
import ProfilePanel from '../../components/admin/ProfilePanel'
import EducationPanel from '../../components/admin/EducationPanel'
import ProjectsPanel from '../../components/admin/ProjectsPanel'
import SkillsPanel from '../../components/admin/SkillsPanel'
import ExperiencePanel from '../../components/admin/ExperiencePanel'
import SocialsPanel from '../../components/admin/SocialsPanel'
import ResumePanel from '../../components/admin/ResumePanel'
import MessagesPanel from '../../components/admin/MessagesPanel'
import SettingsPanel from '../../components/admin/SettingsPanel'

const NAV_ITEMS = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'profile', label: 'Profile', icon: User },
  { id: 'education', label: 'Education', icon: GraduationCap },
  { id: 'projects', label: 'Projects', icon: FolderGit2 },
  { id: 'skills', label: 'Skills', icon: Layers },
  { id: 'experience', label: 'Experience', icon: Briefcase },
  { id: 'socials', label: 'Social Links', icon: Share2 },
  { id: 'resume', label: 'Resume PDF', icon: FileText },
  { id: 'messages', label: 'Messages', icon: Mail },
  { id: 'settings', label: 'Site Settings', icon: Settings },
]

export default function AdminDashboard({ theme, onToggleTheme }) {
  const { admin, authLoading, logout } = useAuth()
  const { refetchPortfolio } = usePortfolio()
  const navigate = useNavigate()

  const [activeTab, setActiveTab] = useState('overview')
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [dashboard, setDashboard] = useState(null)
  const [toast, setToast] = useState(null)

  const notify = useCallback((message, type = 'success') => {
    setToast({ message, type, id: Date.now() })
    setTimeout(() => {
      setToast((prev) => (prev && Date.now() - prev.id >= 3800 ? null : prev))
    }, 4000)
  }, [])

  const loadDashboard = useCallback(async () => {
    try {
      const res = await api.get('/api/admin/dashboard')
      setDashboard(res.data)
    } catch {
      // Handled gracefully
    }
  }, [])

  useEffect(() => {
    if (admin) {
      loadDashboard()
    }
  }, [admin, loadDashboard])

  const handleDataSaved = useCallback(() => {
    loadDashboard()
    refetchPortfolio()
  }, [loadDashboard, refetchPortfolio])

  const handleLogout = async () => {
    await logout()
    navigate('/admin/login', { replace: true })
  }

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center text-slate-500">
        <Loader2 className="h-6 w-6 animate-spin mr-2" />
        Verifying admin session...
      </div>
    )
  }

  if (!admin) {
    return <Navigate to="/admin/login" replace />
  }

  const unreadCount = dashboard?.counts?.unreadMessages ?? 0

  const renderPanel = () => {
    switch (activeTab) {
      case 'overview':
        return <OverviewPanel dashboard={dashboard} onNavigateTab={setActiveTab} />
      case 'profile':
        return <ProfilePanel onNotify={notify} onSaved={handleDataSaved} />
      case 'education':
        return <EducationPanel onNotify={notify} onSaved={handleDataSaved} />
      case 'projects':
        return <ProjectsPanel onNotify={notify} onSaved={handleDataSaved} />
      case 'skills':
        return <SkillsPanel onNotify={notify} onSaved={handleDataSaved} />
      case 'experience':
        return <ExperiencePanel onNotify={notify} onSaved={handleDataSaved} />
      case 'socials':
        return <SocialsPanel onNotify={notify} onSaved={handleDataSaved} />
      case 'resume':
        return <ResumePanel onNotify={notify} onSaved={handleDataSaved} />
      case 'messages':
        return <MessagesPanel onNotify={notify} onSaved={handleDataSaved} />
      case 'settings':
        return <SettingsPanel onNotify={notify} onSaved={handleDataSaved} />
      default:
        return null
    }
  }

  const SidebarContent = (
    <div className="flex h-full flex-col justify-between p-4">
      <div className="space-y-6">
        <div className="flex items-center justify-between px-2">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-purple-600 to-cyan-500 font-display font-bold text-white">
              DT.
            </span>
            <div>
              <div className="font-display text-sm font-bold text-slate-900 dark:text-white">
                Portfolio CMS
              </div>
              <div className="font-mono text-[10px] text-slate-500">Single Admin</div>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            className="lg:hidden rounded-lg p-1 text-slate-500"
            aria-label="Close sidebar"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="space-y-1" aria-label="Admin Navigation">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon
            const active = activeTab === item.id
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setActiveTab(item.id)
                  setSidebarOpen(false)
                }}
                className={`flex w-full items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors ${
                  active
                    ? 'bg-gradient-to-r from-purple-600 to-blue-600 text-white shadow-sm'
                    : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/70'
                }`}
              >
                <span className="flex items-center gap-2.5">
                  <Icon className="h-4 w-4 shrink-0" />
                  <span>{item.label}</span>
                </span>
                {item.id === 'messages' && unreadCount > 0 && (
                  <span
                    className={`rounded-full px-2 py-0.5 font-mono text-[10px] font-semibold ${
                      active ? 'bg-white/20 text-white' : 'bg-rose-500 text-white'
                    }`}
                  >
                    {unreadCount}
                  </span>
                )}
              </button>
            )
          })}
        </nav>
      </div>

      <div className="border-t border-slate-200 dark:border-slate-800 pt-4 space-y-2">
        <div className="px-2 text-xs">
          <div className="font-semibold text-slate-900 dark:text-white truncate">{admin.name}</div>
          <div className="font-mono text-[11px] text-slate-500 truncate">{admin.email}</div>
        </div>
        <button
          type="button"
          onClick={handleLogout}
          className="flex w-full items-center gap-2 rounded-xl border border-rose-500/30 px-3.5 py-2 text-xs font-medium text-rose-500 hover:bg-rose-500/10 transition-colors"
        >
          <LogOut className="h-4 w-4" />
          <span>Sign Out</span>
        </button>
      </div>
    </div>
  )

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-[#050711] text-slate-900 dark:text-slate-100 flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-64 shrink-0 border-r border-slate-200 dark:border-slate-800/80 bg-white/80 dark:bg-slate-950/75 backdrop-blur-xl sticky top-0 h-screen">
        {SidebarContent}
      </aside>

      {/* Mobile Sidebar Overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-50 flex lg:hidden bg-slate-950/60 backdrop-blur-sm"
          onClick={() => setSidebarOpen(false)}
        >
          <aside
            onClick={(e) => e.stopPropagation()}
            className="w-72 h-full bg-white dark:bg-slate-950 border-r border-slate-200 dark:border-slate-800"
          >
            {SidebarContent}
          </aside>
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-slate-200 dark:border-slate-800/80 bg-white/85 dark:bg-slate-950/80 backdrop-blur-xl px-4 sm:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open admin menu"
              className="lg:hidden rounded-xl border border-slate-300 dark:border-slate-700 p-2"
            >
              <Menu className="h-4 w-4" />
            </button>
            <h1 className="font-display text-lg font-bold capitalize">
              {NAV_ITEMS.find((n) => n.id === activeTab)?.label || 'Dashboard'}
            </h1>
          </div>

          <div className="flex items-center gap-2.5">
            <Link
              to="/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 dark:border-slate-700 px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 hover:border-purple-500"
            >
              <span>View Portfolio</span>
              <ExternalLink className="h-3.5 w-3.5" />
            </Link>
            <ThemeToggle theme={theme} onToggle={onToggleTheme} />
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-6xl w-full mx-auto">
          {renderPanel()}
        </main>
      </div>

      {/* Toast Notification */}
      {toast && (
        <div
          role="status"
          className={`fixed bottom-5 right-5 z-50 flex items-center gap-2.5 rounded-2xl border px-4 py-3 text-xs sm:text-sm shadow-2xl backdrop-blur-md ${
            toast.type === 'error'
              ? 'border-rose-500/40 bg-rose-950/90 text-rose-100'
              : 'border-emerald-500/40 bg-slate-900/95 text-slate-100'
          }`}
        >
          {toast.type === 'error' ? (
            <AlertCircle className="h-4 w-4 text-rose-400 shrink-0" />
          ) : (
            <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" />
          )}
          <span>{toast.message}</span>
        </div>
      )}
    </div>
  )
}
