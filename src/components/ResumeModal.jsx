import { useEffect } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import {
  Briefcase,
  Download,
  ExternalLink,
  FileText,
  GraduationCap,
  Info,
  MapPin,
  Printer,
  X,
} from 'lucide-react'
import { usePortfolio } from '../context/PortfolioContext'

export default function ResumeModal({ open, onClose }) {
  const { profile, education, experience, projects, skillCategories, resolveAssetUrl } =
    usePortfolio()

  useEffect(() => {
    if (!open) return
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [open, onClose])

  if (!profile) return null

  const resumeUrl = resolveAssetUrl(profile.resume?.resumeUrl)
  const fileName = profile.resume?.fileName || 'Resume.pdf'
  const primaryEdu = education?.[0]
  const currentExp = experience?.[0]

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 backdrop-blur-sm p-4"
          onClick={onClose}
          role="dialog"
          aria-modal="true"
          aria-labelledby="resume-modal-title"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 12 }}
            transition={{ duration: 0.2 }}
            onClick={(e) => e.stopPropagation()}
            className="glass-card-strong glow-border relative max-h-[88vh] w-full max-w-2xl overflow-y-auto rounded-2xl p-6 sm:p-8"
          >
            <div className="flex items-start justify-between gap-4 border-b border-slate-200/70 dark:border-slate-800 pb-4">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-purple-500/15 text-purple-600 dark:text-purple-300">
                  <FileText className="h-5 w-5" />
                </div>
                <div>
                  <h3
                    id="resume-modal-title"
                    className="font-display text-xl font-bold text-slate-900 dark:text-white"
                  >
                    {profile.name} — Resume Summary
                  </h3>
                  <p className="text-sm text-slate-500 dark:text-slate-400">{profile.title}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close resume modal"
                className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-200/60 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-white transition-colors"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {!resumeUrl && (
              <div className="mt-4 flex items-start gap-3 rounded-xl border border-cyan-500/30 bg-cyan-500/10 p-3.5 text-xs sm:text-sm text-cyan-800 dark:text-cyan-200">
                <Info className="h-4 w-4 mt-0.5 shrink-0" />
                <p>No PDF file is currently attached. Upload a resume PDF from the Admin Dashboard.</p>
              </div>
            )}

            <div className="mt-5 space-y-5 text-sm text-slate-700 dark:text-slate-300">
              <div className="flex flex-wrap gap-4 text-xs text-slate-600 dark:text-slate-400">
                <span className="inline-flex items-center gap-1.5">
                  <MapPin className="h-3.5 w-3.5 text-purple-400" />
                  {profile.location}
                </span>
                {primaryEdu && (
                  <span className="inline-flex items-center gap-1.5">
                    <GraduationCap className="h-3.5 w-3.5 text-blue-400" />
                    {primaryEdu.degree}
                  </span>
                )}
                {currentExp && (
                  <span className="inline-flex items-center gap-1.5">
                    <Briefcase className="h-3.5 w-3.5 text-cyan-400" />
                    {currentExp.role} @ {currentExp.company}
                  </span>
                )}
              </div>

              <div>
                <h4 className="font-display font-semibold text-slate-900 dark:text-white mb-1.5">
                  Summary
                </h4>
                <p className="leading-relaxed">{profile.aboutMe}</p>
              </div>

              {education?.length > 0 && (
                <div>
                  <h4 className="font-display font-semibold text-slate-900 dark:text-white mb-2">
                    Education
                  </h4>
                  <div className="space-y-2">
                    {education.map((edu) => (
                      <div
                        key={edu._id || edu.degree}
                        className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-200/60 dark:border-slate-800/80 p-2.5"
                      >
                        <div>
                          <p className="font-medium text-slate-900 dark:text-slate-100">
                            {edu.degree}
                          </p>
                          <p className="text-xs text-slate-500 dark:text-slate-400">
                            {edu.institution}
                          </p>
                        </div>
                        <span className="font-mono text-xs text-cyan-600 dark:text-cyan-300">
                          {edu.period}
                          {edu.score ? ` • ${edu.score}` : ''}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {profile.spokenLanguages?.length > 0 && (
                <div>
                  <h4 className="font-display font-semibold text-slate-900 dark:text-white mb-1.5">
                    Languages
                  </h4>
                  <p className="text-slate-600 dark:text-slate-300">
                    {profile.spokenLanguages.join(' • ')}
                  </p>
                </div>
              )}

              {experience?.length > 0 && (
                <div>
                  <h4 className="font-display font-semibold text-slate-900 dark:text-white mb-1.5">
                    Experience
                  </h4>
                  <div className="space-y-2">
                    {experience.map((exp) => (
                      <div
                        key={exp._id || exp.company}
                        className="rounded-xl border border-slate-200/70 dark:border-slate-800 bg-slate-100/60 dark:bg-slate-900/50 p-3.5"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="font-semibold text-slate-900 dark:text-white">
                            {exp.role} — {exp.company}
                          </span>
                          <span className="font-mono text-xs text-purple-600 dark:text-purple-300">
                            {exp.startDate}
                            {exp.duration ? ` (${exp.duration})` : ''}
                          </span>
                        </div>
                        <p className="mt-1.5 text-slate-600 dark:text-slate-300">{exp.description}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {projects?.length > 0 && (
                <div>
                  <h4 className="font-display font-semibold text-slate-900 dark:text-white mb-2">
                    Projects
                  </h4>
                  <ul className="space-y-2">
                    {projects.map((p) => (
                      <li
                        key={p._id || p.title}
                        className="rounded-lg border border-slate-200/60 dark:border-slate-800/80 p-2.5"
                      >
                        <span className="font-semibold text-slate-900 dark:text-white">
                          {p.title}
                        </span>
                        {p.subtitle && (
                          <span className="text-slate-500 dark:text-slate-400">
                            {' '}
                            — {p.subtitle}
                          </span>
                        )}
                        <div className="mt-1 font-mono text-xs text-cyan-600 dark:text-cyan-300">
                          {(p.techStack || []).join(' • ')}
                        </div>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {skillCategories?.length > 0 && (
                <div>
                  <h4 className="font-display font-semibold text-slate-900 dark:text-white mb-2">
                    Technical Stack
                  </h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {skillCategories.map((cat) => (
                      <div
                        key={cat.id}
                        className="rounded-lg border border-slate-200/60 dark:border-slate-800/80 p-2.5"
                      >
                        <div className="font-mono text-xs uppercase tracking-wider text-purple-600 dark:text-purple-300">
                          {cat.title}
                        </div>
                        <div className="mt-1 text-xs text-slate-700 dark:text-slate-300">
                          {cat.skills.map((s) => `${s.name} (${s.stage})`).join(', ')}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="mt-6 flex flex-wrap items-center justify-end gap-3 border-t border-slate-200/70 dark:border-slate-800 pt-4">
              {resumeUrl && (
                <>
                  <a
                    href={resumeUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-xl border border-cyan-500/40 bg-cyan-500/10 px-4 py-2 text-sm font-medium text-cyan-700 dark:text-cyan-300 hover:bg-cyan-500/20 transition-colors"
                  >
                    <ExternalLink className="h-4 w-4" />
                    View PDF
                  </a>
                  <a
                    href={resumeUrl}
                    download={fileName}
                    className="inline-flex items-center gap-2 rounded-xl cms-gradient-bg px-4 py-2 text-sm font-semibold text-white hover:opacity-95 transition-opacity"
                  >
                    <Download className="h-4 w-4" />
                    Download PDF
                  </a>
                </>
              )}
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center gap-2 rounded-xl border border-slate-300 dark:border-slate-700 px-4 py-2 text-sm font-medium text-slate-700 dark:text-slate-200 hover:border-purple-500/60 transition-colors"
              >
                <Printer className="h-4 w-4" />
                Print
              </button>
              <button
                type="button"
                onClick={onClose}
                className="inline-flex items-center gap-2 rounded-xl bg-slate-900 dark:bg-slate-800 px-4 py-2 text-sm font-semibold text-white hover:opacity-95 transition-opacity"
              >
                Close
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
