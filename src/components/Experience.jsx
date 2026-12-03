import { motion } from 'framer-motion'
import { Briefcase, Calendar, CheckCircle2, Clock, ExternalLink, MapPin } from 'lucide-react'
import { usePortfolio } from '../context/PortfolioContext'
import { usePrefersReducedMotion } from '../hooks/useReducedMotion'
import SectionHeading from './SectionHeading'

export default function Experience() {
  const { experience } = usePortfolio()
  const reducedMotion = usePrefersReducedMotion()

  return (
    <section id="experience" className="cms-section relative">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeading
          eyebrow="Experience Timeline"
          title="Practical industry exposure"
          subtitle="Hands-on web development experience contributing to real frontend and backend tasks."
        />

        {experience.length === 0 ? (
          <div className="glass-card cms-radius-card p-10 text-center text-slate-500 dark:text-slate-400">
            No experience entries published yet.
          </div>
        ) : (
          <div className="relative pl-6 sm:pl-10">
            <div
              className="absolute left-2 sm:left-4 top-2 bottom-2 w-0.5 cms-gradient-bg"
              aria-hidden="true"
            />

            <div className="space-y-8">
              {experience.map((item, idx) => (
                <motion.article
                  key={item._id || item.id}
                  initial={reducedMotion ? false : { opacity: 0, y: 22 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.25 }}
                  transition={{ duration: 0.45, delay: idx * 0.1 }}
                  className="relative"
                >
                  <div
                    className="absolute -left-[22px] sm:-left-[30px] top-6 flex h-5 w-5 items-center justify-center rounded-full border-2 border-cyan-400 bg-[#050711] shadow-[0_0_16px_rgba(34,211,238,0.7)]"
                    aria-hidden="true"
                  >
                    <span className="h-2 w-2 rounded-full bg-purple-400" />
                  </div>

                  <div className="glass-card glow-border cms-radius-card p-6 sm:p-8">
                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-purple-600/20 to-cyan-500/20 border border-purple-500/30 text-purple-500 dark:text-cyan-300">
                          <Briefcase className="h-5 w-5" />
                        </div>
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <h3 className="font-display text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">
                              {item.role}
                            </h3>
                            {item.current && (
                              <span className="rounded-full border border-emerald-500/35 bg-emerald-500/10 px-2.5 py-0.5 font-mono text-[11px] font-medium text-emerald-600 dark:text-emerald-300">
                                Current
                              </span>
                            )}
                          </div>
                          {item.companyUrl ? (
                            <a
                              href={item.companyUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 font-medium text-purple-600 dark:text-purple-300 hover:underline"
                            >
                              {item.company}
                              <ExternalLink className="h-3.5 w-3.5" />
                            </a>
                          ) : (
                            <p className="font-medium text-purple-600 dark:text-purple-300">
                              {item.company}
                            </p>
                          )}
                        </div>
                      </div>

                      <div className="flex flex-wrap gap-3 text-xs font-mono text-slate-600 dark:text-slate-300">
                        <span className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-100/70 dark:bg-slate-900/70 px-3 py-1.5">
                          <Calendar className="h-3.5 w-3.5 text-purple-400" />
                          {item.startDate}
                          {item.endDate ? ` – ${item.endDate}` : ''}
                        </span>
                        {item.duration && (
                          <span className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-100/70 dark:bg-slate-900/70 px-3 py-1.5">
                            <Clock className="h-3.5 w-3.5 text-cyan-400" />
                            {item.duration}
                          </span>
                        )}
                      </div>
                    </div>

                    <p className="mt-5 text-sm sm:text-base text-slate-700 dark:text-slate-200 leading-relaxed">
                      {item.description}
                    </p>

                    {item.focusAreas?.length > 0 && (
                      <div className="mt-5 pt-5 border-t border-slate-200/70 dark:border-slate-800">
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                          {item.focusAreas.map((focus) => (
                            <div
                              key={focus}
                              className="flex items-center gap-2 text-xs sm:text-sm text-slate-600 dark:text-slate-300"
                            >
                              <CheckCircle2 className="h-4 w-4 text-cyan-400 shrink-0" />
                              <span>{focus}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {item.location && (
                      <div className="mt-4 flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
                        <MapPin className="h-3.5 w-3.5 text-blue-400" />
                        <span>{item.location}</span>
                      </div>
                    )}
                  </div>
                </motion.article>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  )
}
