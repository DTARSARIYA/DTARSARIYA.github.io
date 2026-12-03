import { useEffect, useMemo, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import {
  CheckCircle2,
  ExternalLink,
  Eye,
  FolderCode,
  Github,
  Info,
  Search,
  Star,
  TerminalSquare,
  X,
} from 'lucide-react'
import { usePortfolio } from '../context/PortfolioContext'
import { usePrefersReducedMotion } from '../hooks/useReducedMotion'
import SectionHeading from './SectionHeading'

export default function Projects({ externalSelectedProjectId, onClearExternalProject, onNotify }) {
  const { projects, resolveAssetUrl } = usePortfolio()
  const [selectedCategory, setSelectedCategory] = useState('All')
  const [searchQuery, setSearchQuery] = useState('')
  const [activeProject, setActiveProject] = useState(null)
  const reducedMotion = usePrefersReducedMotion()

  const categories = useMemo(() => {
    const set = new Set(['All'])
    projects.forEach((p) => {
      if (p.category) set.add(p.category)
      ;(p.filterTags || []).forEach((t) => set.add(t))
    })
    return Array.from(set)
  }, [projects])

  useEffect(() => {
    if (externalSelectedProjectId) {
      const found = projects.find(
        (p) => (p._id || p.id) === externalSelectedProjectId
      )
      if (found) setActiveProject(found)
      onClearExternalProject?.()
    }
  }, [externalSelectedProjectId, projects, onClearExternalProject])

  useEffect(() => {
    if (!activeProject) return
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setActiveProject(null)
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [activeProject])

  const filteredProjects = useMemo(() => {
    return projects.filter((project) => {
      const tags = [project.category, ...(project.filterTags || [])].filter(Boolean)
      const matchesCategory = selectedCategory === 'All' || tags.includes(selectedCategory)
      const q = searchQuery.trim().toLowerCase()
      const matchesQuery =
        !q ||
        project.title.toLowerCase().includes(q) ||
        (project.subtitle || '').toLowerCase().includes(q) ||
        (project.description || '').toLowerCase().includes(q) ||
        (project.techStack || []).some((t) => t.toLowerCase().includes(q))
      return matchesCategory && matchesQuery
    })
  }, [projects, selectedCategory, searchQuery])

  const handleMissingLink = (kind, projectTitle) => {
    onNotify?.(`${projectTitle}: ${kind} link is not published yet.`)
  }

  return (
    <section id="projects" className="cms-section relative">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeading
          eyebrow="Featured Projects"
          title="Selected builds & engineering work"
          subtitle="Real projects I have contributed to and built—with transparent roles, tech stacks, and architecture previews."
        />

        {projects.length === 0 ? (
          <div className="glass-card cms-radius-card p-10 text-center text-slate-500 dark:text-slate-400">
            No published projects yet. Publish a project from the Admin Dashboard.
          </div>
        ) : (
          <>
            <div className="mb-10 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
              <div
                className="flex flex-wrap gap-2"
                role="tablist"
                aria-label="Filter projects by category"
              >
                {categories.map((cat) => {
                  const active = selectedCategory === cat
                  return (
                    <button
                      key={cat}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => setSelectedCategory(cat)}
                      className={`rounded-xl px-4 py-2 text-xs sm:text-sm font-medium transition-all ${
                        active
                          ? 'cms-gradient-bg text-white shadow-md'
                          : 'border border-slate-300/80 dark:border-slate-700/80 bg-white/70 dark:bg-slate-900/60 text-slate-700 dark:text-slate-300 hover:border-purple-500/50'
                      }`}
                    >
                      {cat}
                    </button>
                  )
                })}
              </div>

              <div className="relative w-full md:w-72">
                <Search className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search projects or tech..."
                  aria-label="Search projects or technologies"
                  className="w-full rounded-xl border border-slate-300/80 dark:border-slate-700/80 bg-white/75 dark:bg-slate-900/75 pl-10 pr-4 py-2 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:border-purple-500 focus:outline-none"
                />
              </div>
            </div>

            {filteredProjects.length === 0 ? (
              <div className="glass-card cms-radius-card p-10 text-center">
                <p className="font-display text-lg font-semibold text-slate-800 dark:text-slate-200">
                  No projects match &ldquo;{searchQuery}&rdquo;
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSelectedCategory('All')
                    setSearchQuery('')
                  }}
                  className="mt-4 rounded-xl bg-purple-600 px-4 py-2 text-xs font-semibold text-white hover:bg-purple-500 transition-colors"
                >
                  Reset Filters
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredProjects.map((project, idx) => {
                  const key = project._id || project.id
                  const screenshotSrc = resolveAssetUrl(project.screenshot)
                  return (
                    <motion.article
                      key={key}
                      initial={reducedMotion ? false : { opacity: 0, y: 20 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true, amount: 0.15 }}
                      transition={{ duration: 0.4, delay: idx * 0.07 }}
                      className="group glass-card glow-border cms-radius-card flex flex-col overflow-hidden hover:-translate-y-1 transition-transform duration-300"
                    >
                      <div className="relative h-48 overflow-hidden border-b border-slate-200/80 dark:border-slate-800 bg-slate-950">
                        {screenshotSrc ? (
                          <img
                            src={screenshotSrc}
                            alt={`${project.title} preview`}
                            loading="lazy"
                            className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-500"
                          />
                        ) : (
                          <div className="relative flex h-full w-full flex-col justify-between bg-gradient-to-br from-[#0b1024] via-[#0e1530] to-[#160f2d] p-4 text-slate-200">
                            <div className="flex items-center justify-between gap-2">
                              <span className="inline-flex items-center gap-1.5 rounded-full border border-cyan-400/30 bg-cyan-400/10 px-2.5 py-0.5 font-mono text-[10px] text-cyan-300 truncate">
                                <TerminalSquare className="h-3 w-3 shrink-0" />
                                {project.previewBlueprint?.badge || 'Project Architecture'}
                              </span>
                              <span className="font-mono text-[10px] text-slate-400 shrink-0">
                                {project.status}
                              </span>
                            </div>

                            <div className="rounded-xl border border-slate-800 bg-slate-950/80 p-3 font-mono text-[11px] leading-relaxed text-slate-300 space-y-1">
                              {(project.previewBlueprint?.lines?.length
                                ? project.previewBlueprint.lines
                                : project.techStack.slice(0, 3)
                              ).map((line) => (
                                <div key={line} className="truncate">
                                  <span className="text-purple-400 mr-1.5">$</span>
                                  {line}
                                </div>
                              ))}
                            </div>

                            <div className="flex items-center justify-between text-[10px] font-mono text-slate-400">
                              <span>{project.category}</span>
                              {project.featured && (
                                <span className="inline-flex items-center gap-1 text-amber-300">
                                  <Star className="h-3 w-3" /> Featured
                                </span>
                              )}
                            </div>
                          </div>
                        )}
                      </div>

                      <div className="flex flex-1 flex-col p-6">
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <span className="font-mono text-[11px] uppercase tracking-wider text-purple-600 dark:text-cyan-300">
                              {project.role || project.category}
                            </span>
                            <h3 className="mt-1 font-display text-xl font-bold text-slate-900 dark:text-white">
                              {project.title}
                            </h3>
                            {project.subtitle && (
                              <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                                {project.subtitle}
                              </p>
                            )}
                          </div>
                        </div>

                        <p className="mt-3 text-sm text-slate-600 dark:text-slate-300 leading-relaxed flex-1">
                          {project.description}
                        </p>

                        <div className="mt-4 flex flex-wrap gap-1.5">
                          {(project.techStack || []).map((tech) => (
                            <span
                              key={tech}
                              className="rounded-lg border border-slate-200 dark:border-slate-700/80 bg-slate-100/80 dark:bg-slate-900/80 px-2.5 py-1 font-mono text-[11px] text-slate-700 dark:text-slate-200"
                            >
                              {tech}
                            </span>
                          ))}
                        </div>

                        <div className="mt-5 pt-4 border-t border-slate-200/80 dark:border-slate-800 flex items-center justify-between gap-2">
                          <button
                            type="button"
                            onClick={() => setActiveProject(project)}
                            className="inline-flex items-center gap-1.5 rounded-xl cms-gradient-bg px-3.5 py-2 text-xs font-semibold text-white hover:opacity-95 transition-opacity"
                          >
                            <Eye className="h-3.5 w-3.5" />
                            <span>View Details</span>
                          </button>

                          <div className="flex items-center gap-2">
                            {project.githubUrl ? (
                              <a
                                href={project.githubUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                aria-label={`${project.title} GitHub Repository`}
                                className="inline-flex items-center gap-1 rounded-xl border border-slate-300 dark:border-slate-700 px-2.5 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 hover:border-purple-500/60 transition-colors"
                              >
                                <Github className="h-3.5 w-3.5" />
                                <span>Code</span>
                              </a>
                            ) : (
                              <button
                                type="button"
                                onClick={() => handleMissingLink('GitHub repository', project.title)}
                                title="Repository URL not yet linked"
                                className="inline-flex items-center gap-1 rounded-xl border border-slate-300/70 dark:border-slate-800 px-2.5 py-2 text-xs font-medium text-slate-500 dark:text-slate-400 hover:border-slate-500 transition-colors"
                              >
                                <Github className="h-3.5 w-3.5" />
                                <span>Repo</span>
                              </button>
                            )}

                            {project.liveUrl ? (
                              <a
                                href={project.liveUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                aria-label={`${project.title} Live Demo`}
                                className="inline-flex items-center gap-1 rounded-xl border border-cyan-500/40 bg-cyan-500/10 px-2.5 py-2 text-xs font-medium text-cyan-700 dark:text-cyan-300 hover:bg-cyan-500/20 transition-colors"
                              >
                                <ExternalLink className="h-3.5 w-3.5" />
                                <span>Live</span>
                              </a>
                            ) : (
                              <button
                                type="button"
                                onClick={() => handleMissingLink('Live demo', project.title)}
                                title="Live demo not deployed"
                                className="inline-flex items-center gap-1 rounded-xl border border-slate-300/70 dark:border-slate-800 px-2.5 py-2 text-xs font-medium text-slate-500 dark:text-slate-400 hover:border-slate-500 transition-colors"
                              >
                                <ExternalLink className="h-3.5 w-3.5" />
                                <span>Demo</span>
                              </button>
                            )}
                          </div>
                        </div>
                      </div>
                    </motion.article>
                  )
                })}
              </div>
            )}
          </>
        )}
      </div>

      <AnimatePresence>
        {activeProject && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setActiveProject(null)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 backdrop-blur-sm p-4"
            role="dialog"
            aria-modal="true"
            aria-labelledby="project-modal-title"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 12 }}
              transition={{ duration: 0.2 }}
              onClick={(e) => e.stopPropagation()}
              className="glass-card-strong glow-border max-h-[88vh] w-full max-w-2xl overflow-y-auto rounded-3xl p-6 sm:p-8"
            >
              <div className="flex items-start justify-between gap-4 border-b border-slate-200/70 dark:border-slate-800 pb-4">
                <div className="flex items-center gap-3">
                  <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-purple-500/15 text-purple-500 dark:text-cyan-300">
                    <FolderCode className="h-5 w-5" />
                  </div>
                  <div>
                    <span className="font-mono text-xs text-purple-600 dark:text-cyan-300">
                      {activeProject.role || activeProject.category}
                    </span>
                    <h3
                      id="project-modal-title"
                      className="font-display text-2xl font-bold text-slate-900 dark:text-white"
                    >
                      {activeProject.title}
                    </h3>
                    {activeProject.subtitle && (
                      <p className="text-sm text-slate-500 dark:text-slate-400">
                        {activeProject.subtitle}
                      </p>
                    )}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveProject(null)}
                  aria-label="Close project details"
                  className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-200/60 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-white transition-colors"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <div className="mt-5 space-y-5">
                {activeProject.screenshot && (
                  <img
                    src={resolveAssetUrl(activeProject.screenshot)}
                    alt={activeProject.title}
                    className="w-full max-h-64 rounded-2xl object-cover border border-slate-200 dark:border-slate-800"
                  />
                )}

                <p className="text-sm sm:text-base text-slate-700 dark:text-slate-200 leading-relaxed">
                  {activeProject.description}
                </p>

                {activeProject.highlights?.length > 0 && (
                  <div>
                    <h4 className="font-display text-sm font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2.5">
                      Key Implementation Highlights
                    </h4>
                    <ul className="space-y-2">
                      {activeProject.highlights.map((item) => (
                        <li
                          key={item}
                          className="flex items-start gap-2.5 text-sm text-slate-700 dark:text-slate-300"
                        >
                          <CheckCircle2 className="h-4 w-4 text-emerald-400 mt-0.5 shrink-0" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                <div>
                  <h4 className="font-display text-sm font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2.5">
                    Technology Stack
                  </h4>
                  <div className="flex flex-wrap gap-2">
                    {(activeProject.techStack || []).map((tech) => (
                      <span
                        key={tech}
                        className="rounded-xl border border-purple-500/30 bg-purple-500/10 px-3 py-1 font-mono text-xs text-purple-700 dark:text-purple-200"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>
                </div>

                {(!activeProject.githubUrl || !activeProject.liveUrl) && (
                  <div className="flex items-start gap-3 rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-slate-100/70 dark:bg-slate-900/60 p-3.5 text-xs text-slate-600 dark:text-slate-300">
                    <Info className="h-4 w-4 text-cyan-400 shrink-0 mt-0.5" />
                    <p>
                      Some public links are not yet published for this project.
                    </p>
                  </div>
                )}

                <div className="flex flex-wrap items-center justify-end gap-3 pt-2 border-t border-slate-200/70 dark:border-slate-800">
                  {activeProject.githubUrl && (
                    <a
                      href={activeProject.githubUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 rounded-xl border border-slate-300 dark:border-slate-700 px-4 py-2 text-sm font-medium text-slate-800 dark:text-slate-100 hover:border-purple-500"
                    >
                      <Github className="h-4 w-4" />
                      View GitHub Repo
                    </a>
                  )}
                  {activeProject.liveUrl && (
                    <a
                      href={activeProject.liveUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 rounded-xl cms-gradient-bg px-4 py-2 text-sm font-semibold text-white"
                    >
                      <ExternalLink className="h-4 w-4" />
                      Open Live Demo
                    </a>
                  )}
                  <button
                    type="button"
                    onClick={() => setActiveProject(null)}
                    className="rounded-xl bg-slate-900 dark:bg-slate-800 px-4 py-2 text-sm font-medium text-white hover:opacity-90"
                  >
                    Close
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  )
}
