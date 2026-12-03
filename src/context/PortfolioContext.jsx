import { createContext, useCallback, useContext, useEffect, useState } from 'react'
import { api, resolveAssetUrl } from '../services/api'
import { portfolioData } from '../data/portfolio'
import { projectsData } from '../data/projects'
import { skillCategories as staticSkillCategories } from '../data/skills'

const PortfolioContext = createContext(null)

const DEFAULT_SECTIONS = [
  { id: 'home', label: 'Home', visible: true, order: 0 },
  { id: 'about', label: 'About', visible: true, order: 1 },
  { id: 'skills', label: 'Skills', visible: true, order: 2 },
  { id: 'projects', label: 'Projects', visible: true, order: 3 },
  { id: 'experience', label: 'Experience', visible: true, order: 4 },
  { id: 'github', label: 'GitHub', visible: true, order: 5 },
  { id: 'contact', label: 'Contact', visible: true, order: 6 },
]

const RADIUS_MAP = {
  sharp: '0.5rem',
  rounded: '1.5rem',
  pill: '2rem',
}

const SPACING_MAP = {
  compact: '3.5rem',
  normal: '5.5rem',
  relaxed: '7.5rem',
}

const buildStaticSnapshot = () => ({
  profile: {
    brandLogo: portfolioData.brandLogo,
    name: portfolioData.name,
    shortName: portfolioData.shortName,
    profileImage: portfolioData.profileImage,
    title: portfolioData.title,
    animatedRoles: portfolioData.animatedRoles,
    location: portfolioData.location,
    heroIntro: portfolioData.heroIntro,
    aboutMe: portfolioData.aboutMe,
    careerGoals: portfolioData.careerGoals,
    availability: portfolioData.availability,
    interests: portfolioData.interests,
    spokenLanguages: portfolioData.spokenLanguages,
    socials: portfolioData.socials,
    resume: { ...portfolioData.resume, showResumeButton: true },
  },
  education: (portfolioData.education?.history || []).map((e, i) => ({
    id: `edu-${i}`,
    degree: e.level,
    institution: e.institution,
    period: e.period,
    score: e.score,
  })),
  projects: projectsData,
  skills: staticSkillCategories.flatMap((c) =>
    c.skills.map((s) => ({ ...s, category: c.title }))
  ),
  skillCategories: staticSkillCategories,
  experience: portfolioData.experience,
  settings: {
    sections: DEFAULT_SECTIONS,
    animationsEnabled: true,
    defaultTheme: 'dark',
  },
})

export function PortfolioProvider({ children, onSyncDefaultTheme }) {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const applySiteSettings = useCallback(
    (settings, profile) => {
      if (typeof document === 'undefined' || !settings) return
      const root = document.documentElement

      if (settings.siteTitle) {
        document.title = settings.siteTitle
      } else if (profile?.name) {
        document.title = `${profile.name} | ${profile.title || 'Developer Portfolio'}`
      }

      if (settings.primaryColor) root.style.setProperty('--accent-purple', settings.primaryColor)
      if (settings.secondaryColor) root.style.setProperty('--accent-blue', settings.secondaryColor)
      if (settings.accentColor) root.style.setProperty('--accent-cyan', settings.accentColor)
      if (settings.fontFamily) root.style.setProperty('--font-display', `'${settings.fontFamily}'`)

      root.style.setProperty(
        '--cms-card-radius',
        RADIUS_MAP[settings.borderRadius] || RADIUS_MAP.rounded
      )
      root.style.setProperty(
        '--cms-section-py',
        SPACING_MAP[settings.sectionSpacing] || SPACING_MAP.normal
      )

      if (settings.animationsEnabled === false) {
        root.setAttribute('data-cms-no-motion', 'true')
      } else {
        root.removeAttribute('data-cms-no-motion')
      }

      if (settings.defaultTheme) {
        onSyncDefaultTheme?.(settings.defaultTheme)
      }
    },
    [onSyncDefaultTheme]
  )

  const fetchPortfolio = useCallback(async () => {
    // In production static hosting without VITE_API_URL configured yet,
    // preserve the live portfolio cleanly using the static verified snapshot.
    if (import.meta.env.PROD && !import.meta.env.VITE_API_URL) {
      const snapshot = buildStaticSnapshot()
      setData(snapshot)
      applySiteSettings(snapshot.settings, snapshot.profile)
      setLoading(false)
      return
    }

    setLoading(true)
    setError('')
    try {
      const res = await api.get('/api/portfolio')
      const payload = res?.data || {}
      setData(payload)
      applySiteSettings(payload.settings, payload.profile)
    } catch (err) {
      setError(err?.message || 'Unable to load portfolio content from server.')
    } finally {
      setLoading(false)
    }
  }, [applySiteSettings])

  useEffect(() => {
    fetchPortfolio()
  }, [fetchPortfolio])

  const profile = data?.profile || null
  const education = data?.education || []
  const projects = data?.projects || []
  const skills = data?.skills || []
  const skillCategories = data?.skillCategories || []
  const experience = data?.experience || []
  const settings = data?.settings || {
    sections: DEFAULT_SECTIONS,
    animationsEnabled: true,
    defaultTheme: 'dark',
  }

  const orderedSections = [...(settings.sections || DEFAULT_SECTIONS)].sort(
    (a, b) => (a.order ?? 0) - (b.order ?? 0)
  )

  return (
    <PortfolioContext.Provider
      value={{
        profile,
        education,
        projects,
        skills,
        skillCategories,
        experience,
        settings,
        orderedSections,
        loading,
        error,
        refetchPortfolio: fetchPortfolio,
        resolveAssetUrl,
      }}
    >
      {children}
    </PortfolioContext.Provider>
  )
}

export function usePortfolio() {
  const ctx = useContext(PortfolioContext)
  if (!ctx) throw new Error('usePortfolio must be used inside PortfolioProvider')
  return ctx
}
