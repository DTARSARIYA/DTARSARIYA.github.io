import { useCallback, useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import {
  Activity,
  AlertCircle,
  BookOpen,
  Clock,
  ExternalLink,
  GitFork,
  Github,
  RefreshCw,
  Star,
} from 'lucide-react'
import { portfolioData } from '../data/portfolio'
import { projectsData } from '../data/projects'
import { usePrefersReducedMotion } from '../hooks/useReducedMotion'
import SectionHeading from './SectionHeading'

const CACHE_TTL_MS = 20 * 60 * 1000 // 20 minutes
const inFlightRequests = new Map()

function readCache(username) {
  try {
    const raw = window.localStorage.getItem(`dt-github-cache-${username}`)
    if (!raw) return null
    const parsed = JSON.parse(raw)
    if (!parsed?.profile || !parsed?.fetchedAt) return null
    return parsed
  } catch {
    return null
  }
}

function writeCache(username, payload) {
  try {
    window.localStorage.setItem(
      `dt-github-cache-${username}`,
      JSON.stringify({ ...payload, fetchedAt: Date.now() })
    )
  } catch {
    // Ignore storage quota errors
  }
}

async function fetchGitHubBundle(username) {
  if (inFlightRequests.has(username)) {
    return inFlightRequests.get(username)
  }

  const headers = { Accept: 'application/vnd.github+json' }
  const token = import.meta.env.VITE_GITHUB_TOKEN
  if (token) {
    headers.Authorization = `Bearer ${token}`
  }

  const promise = (async () => {
    const [userRes, reposRes] = await Promise.all([
      fetch(`https://api.github.com/users/${encodeURIComponent(username)}`, { headers }),
      fetch(
        `https://api.github.com/users/${encodeURIComponent(username)}/repos?sort=updated&per_page=6`,
        { headers }
      ),
    ])

    if (userRes.status === 404) {
      throw new Error(
        `GitHub user "@${username}" was not found. Update socials.githubUsername in src/data/portfolio.js.`
      )
    }

    if (userRes.status === 403 || reposRes.status === 403) {
      const resetHeader =
        userRes.headers.get('X-RateLimit-Reset') ||
        reposRes.headers.get('X-RateLimit-Reset')
      const resetTime = resetHeader
        ? new Date(Number(resetHeader) * 1000).toLocaleTimeString([], {
            hour: '2-digit',
            minute: '2-digit',
          })
        : null
      throw new Error(
        resetTime
          ? `GitHub public API rate limit reached (60 req/hr per IP). Resets at ${resetTime}.`
          : 'GitHub public API rate limit reached (60 req/hr per IP). Please retry shortly.'
      )
    }

    if (!userRes.ok) {
      throw new Error(`Unable to load GitHub data (HTTP ${userRes.status}).`)
    }

    const profile = await userRes.json()
    const repos = reposRes.ok ? await reposRes.json() : []

    // Fetch public events only if core calls succeeded (skip extra call if low on remaining quota)
    let events = []
    const remaining = Number(userRes.headers.get('X-RateLimit-Remaining') ?? 10)
    if (remaining > 5) {
      try {
        const eventsRes = await fetch(
          `https://api.github.com/users/${encodeURIComponent(username)}/events/public?per_page=5`,
          { headers }
        )
        if (eventsRes.ok) {
          const parsedEvents = await eventsRes.json()
          if (Array.isArray(parsedEvents)) events = parsedEvents
        }
      } catch {
        // Non-fatal
      }
    }

    return {
      profile,
      repos: Array.isArray(repos) ? repos : [],
      events,
    }
  })().finally(() => {
    inFlightRequests.delete(username)
  })

  inFlightRequests.set(username, promise)
  return promise
}

export default function GitHubStats() {
  const username = portfolioData.socials.githubUsername?.trim() || ''
  const [profile, setProfile] = useState(null)
  const [repos, setRepos] = useState([])
  const [events, setEvents] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [cachedNote, setCachedNote] = useState('')
  const reducedMotion = usePrefersReducedMotion()

  const loadGitHub = useCallback(
    async ({ forceRefresh = false } = {}) => {
      if (!username) {
        setError('No GitHub username configured in src/data/portfolio.js.')
        return
      }

      const cached = readCache(username)
      const isFresh = cached && Date.now() - cached.fetchedAt < CACHE_TTL_MS

      if (cached && !forceRefresh && isFresh) {
        setProfile(cached.profile)
        setRepos(cached.repos || [])
        setEvents(cached.events || [])
        setError('')
        setCachedNote(
          `Cached at ${new Date(cached.fetchedAt).toLocaleTimeString([], {
            hour: '2-digit',
            minute: '2-digit',
          })}`
        )
        return
      }

      setLoading(true)
      setError('')

      try {
        const data = await fetchGitHubBundle(username)
        setProfile(data.profile)
        setRepos(data.repos)
        setEvents(data.events)
        setCachedNote('')
        writeCache(username, data)
      } catch (err) {
        if (cached) {
          // Keep showing last verified cached snapshot instead of losing data
          setProfile(cached.profile)
          setRepos(cached.repos || [])
          setEvents(cached.events || [])
          setCachedNote(
            `Showing cached snapshot (${new Date(cached.fetchedAt).toLocaleTimeString([], {
              hour: '2-digit',
              minute: '2-digit',
            })}) — ${err.message}`
          )
          setError('')
        } else {
          setProfile(null)
          setRepos([])
          setEvents([])
          setError(err.message || 'Failed to fetch public GitHub activity.')
        }
      } finally {
        setLoading(false)
      }
    },
    [username]
  )

  useEffect(() => {
    loadGitHub({ forceRefresh: false })
  }, [loadGitHub])

  const fallbackRepoLinks = projectsData.filter((p) => p.githubUrl)

  return (
    <section id="github" className="py-20 sm:py-24 relative">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 mb-12">
          <SectionHeading
            eyebrow="GitHub Live Feed"
            title="Public repositories & activity"
            subtitle={`Fetched directly from GitHub's public REST API for @${username || 'unconfigured'}.`}
          />

          <div className="flex items-center gap-2.5 self-start sm:self-auto">
            <button
              type="button"
              onClick={() => loadGitHub({ forceRefresh: true })}
              disabled={loading}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white/75 dark:bg-slate-900/75 px-3.5 py-2 text-xs font-mono text-slate-700 dark:text-slate-200 hover:border-purple-500/60 disabled:opacity-50 transition-colors"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
              <span>Refresh</span>
            </button>
            {username && (
              <a
                href={`https://github.com/${username}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-xl bg-slate-900 dark:bg-slate-800 px-3.5 py-2 text-xs font-mono text-white hover:bg-purple-600 transition-colors"
              >
                <Github className="h-3.5 w-3.5" />
                <span>@{username}</span>
                <ExternalLink className="h-3 w-3" />
              </a>
            )}
          </div>
        </div>

        {/* Loading Skeletons */}
        {loading && (
          <div className="space-y-6" aria-label="Loading GitHub repositories">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {[1, 2, 3].map((i) => (
                <div key={i} className="glass-card rounded-2xl p-5 animate-pulse">
                  <div className="h-3 w-24 rounded bg-slate-300/60 dark:bg-slate-800" />
                  <div className="mt-3 h-7 w-16 rounded bg-slate-300/60 dark:bg-slate-800" />
                </div>
              ))}
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {[1, 2, 3].map((i) => (
                <div key={i} className="glass-card rounded-2xl p-6 animate-pulse space-y-3">
                  <div className="h-5 w-1/2 rounded bg-slate-300/60 dark:bg-slate-800" />
                  <div className="h-3 w-full rounded bg-slate-300/60 dark:bg-slate-800" />
                  <div className="h-3 w-3/4 rounded bg-slate-300/60 dark:bg-slate-800" />
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Honest Error / Fallback UI when rate-limited & no cache yet */}
        {!loading && error && (
          <div className="space-y-6">
            <div className="glass-card glow-border rounded-3xl p-6 sm:p-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div className="flex items-start gap-3.5">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-amber-500/15 text-amber-500">
                  <AlertCircle className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="font-display text-lg font-semibold text-slate-900 dark:text-white">
                    GitHub Live Stats Temporarily Rate-Limited
                  </h3>
                  <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
                    {error}
                  </p>
                  <p className="mt-1.5 font-mono text-xs text-slate-500 dark:text-slate-400">
                    Responses are automatically cached for 20 minutes once loaded to prevent hitting GitHub&apos;s limit.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => loadGitHub({ forceRefresh: true })}
                className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-purple-600 to-blue-600 px-4 py-2 text-xs font-semibold text-white hover:opacity-95 shrink-0"
              >
                <RefreshCw className="h-3.5 w-3.5" />
                Try Again
              </button>
            </div>

            {/* Verified Static Fallback Links (no fabricated stats) */}
            {fallbackRepoLinks.length > 0 && (
              <div className="space-y-3">
                <p className="font-mono text-xs uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Direct Repository Links (Live metrics resume after rate-limit reset)
                </p>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                  {fallbackRepoLinks.map((proj) => (
                    <a
                      key={proj.id}
                      href={proj.githubUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="glass-card glow-border flex flex-col justify-between rounded-2xl p-5 hover:-translate-y-1 transition-transform"
                    >
                      <div>
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex items-center gap-2 min-w-0">
                            <BookOpen className="h-4 w-4 text-purple-500 shrink-0" />
                            <h4 className="font-display font-bold text-slate-900 dark:text-white truncate">
                              {proj.title}
                            </h4>
                          </div>
                          <ExternalLink className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                        </div>
                        <p className="mt-2 text-xs sm:text-sm text-slate-600 dark:text-slate-300 line-clamp-2">
                          {proj.subtitle}
                        </p>
                      </div>
                      <div className="mt-4 pt-3 border-t border-slate-200/70 dark:border-slate-800 flex items-center justify-between text-xs font-mono text-slate-500 dark:text-slate-400">
                        <span>{proj.techStack.slice(0, 2).join(' • ')}</span>
                        <span className="text-cyan-500">GitHub →</span>
                      </div>
                    </a>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Live / Cached Data View */}
        {!loading && !error && profile && (
          <div className="space-y-8">
            {cachedNote && (
              <div className="inline-flex items-center gap-2 rounded-xl border border-slate-300/70 dark:border-slate-800 bg-white/60 dark:bg-slate-900/60 px-3 py-1.5 font-mono text-[11px] text-slate-600 dark:text-slate-300">
                <Clock className="h-3.5 w-3.5 text-cyan-400 shrink-0" />
                <span>{cachedNote}</span>
              </div>
            )}

            {/* Real Profile Summary Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="glass-card rounded-2xl p-5 flex items-center gap-4">
                <img
                  src={profile.avatar_url}
                  alt={profile.login}
                  className="h-12 w-12 rounded-2xl border border-purple-500/40 object-cover"
                  loading="lazy"
                />
                <div className="min-w-0">
                  <div className="font-display font-bold text-slate-900 dark:text-white truncate">
                    {profile.name || profile.login}
                  </div>
                  <div className="font-mono text-xs text-cyan-600 dark:text-cyan-300 truncate">
                    @{profile.login}
                  </div>
                </div>
              </div>

              <div className="glass-card rounded-2xl p-5">
                <span className="font-mono text-xs uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Public Repositories
                </span>
                <div className="mt-1 font-display text-2xl font-bold text-slate-900 dark:text-white">
                  {profile.public_repos}
                </div>
              </div>

              <div className="glass-card rounded-2xl p-5">
                <span className="font-mono text-xs uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Followers / Following
                </span>
                <div className="mt-1 font-display text-2xl font-bold text-slate-900 dark:text-white">
                  {profile.followers}{' '}
                  <span className="text-sm font-normal text-slate-500 dark:text-slate-400">
                    / {profile.following}
                  </span>
                </div>
              </div>
            </div>

            {/* Public Repositories Grid */}
            {repos.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                {repos.map((repo, idx) => (
                  <motion.a
                    key={repo.id}
                    href={repo.html_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    initial={reducedMotion ? false : { opacity: 0, y: 16 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.15 }}
                    transition={{ duration: 0.35, delay: idx * 0.05 }}
                    className="glass-card glow-border flex flex-col justify-between rounded-2xl p-5 hover:-translate-y-1 transition-transform"
                  >
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-center gap-2 min-w-0">
                          <BookOpen className="h-4 w-4 text-purple-500 shrink-0" />
                          <h3 className="font-display font-bold text-slate-900 dark:text-white truncate">
                            {repo.name}
                          </h3>
                        </div>
                        <ExternalLink className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                      </div>
                      <p className="mt-2 text-xs sm:text-sm text-slate-600 dark:text-slate-300 line-clamp-2">
                        {repo.description || 'No repository description provided.'}
                      </p>
                    </div>

                    <div className="mt-4 pt-3 border-t border-slate-200/70 dark:border-slate-800 flex items-center justify-between text-xs font-mono text-slate-500 dark:text-slate-400">
                      <span className="inline-flex items-center gap-1.5">
                        <span className="h-2 w-2 rounded-full bg-cyan-400" />
                        {repo.language || 'Code'}
                      </span>
                      <div className="flex items-center gap-3">
                        <span className="inline-flex items-center gap-1">
                          <Star className="h-3.5 w-3.5 text-amber-400" />
                          {repo.stargazers_count}
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <GitFork className="h-3.5 w-3.5 text-purple-400" />
                          {repo.forks_count}
                        </span>
                      </div>
                    </div>
                  </motion.a>
                ))}
              </div>
            ) : (
              <div className="glass-card rounded-2xl p-6 text-sm text-slate-600 dark:text-slate-300">
                No public repositories found yet for @{profile.login}.
              </div>
            )}

            {/* Recent Public Contribution Activity */}
            {events.length > 0 && (
              <div className="glass-card rounded-2xl p-5 sm:p-6">
                <div className="flex items-center gap-2 font-mono text-xs uppercase tracking-wider text-purple-600 dark:text-cyan-300 mb-3">
                  <Activity className="h-4 w-4" />
                  Recent Public Activity
                </div>
                <ul className="space-y-2 text-xs sm:text-sm text-slate-700 dark:text-slate-300">
                  {events.map((ev) => (
                    <li
                      key={ev.id}
                      className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200/70 dark:border-slate-800/80 px-3 py-2"
                    >
                      <span>
                        <span className="font-mono text-purple-600 dark:text-purple-300">
                          {ev.type.replace('Event', '')}
                        </span>{' '}
                        in <span className="font-medium">{ev.repo?.name}</span>
                      </span>
                      <span className="font-mono text-[11px] text-slate-500 dark:text-slate-400">
                        {new Date(ev.created_at).toLocaleDateString()}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  )
}
