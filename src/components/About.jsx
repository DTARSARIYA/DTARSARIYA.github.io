import { motion } from 'framer-motion'
import { Briefcase, Compass, GraduationCap, Layers, MapPin, Target } from 'lucide-react'
import { portfolioData } from '../data/portfolio'
import { usePrefersReducedMotion } from '../hooks/useReducedMotion'
import SectionHeading from './SectionHeading'

export default function About() {
  const reducedMotion = usePrefersReducedMotion()

  const infoCards = [
    {
      icon: GraduationCap,
      title: 'Education',
      accent: 'text-purple-500',
      primary: portfolioData.education.degree,
      secondary: `${portfolioData.education.college} • 12th HSC (81.07%) & 10th SSC (83.17%) at BAPS Swaminarayan Vidhyamandir`,
      meta: portfolioData.education.cgpa || portfolioData.location,
    },
    {
      icon: Briefcase,
      title: 'Current Internship',
      accent: 'text-blue-500',
      primary: `${portfolioData.experience[0].role} at ${portfolioData.experience[0].company}`,
      secondary: portfolioData.experience[0].description,
      meta: `${portfolioData.experience[0].startDate} • ${portfolioData.experience[0].duration}`,
    },
    {
      icon: Target,
      title: 'Career Goals',
      accent: 'text-cyan-500',
      primary: 'Aspiring Full Stack Web Developer',
      secondary: portfolioData.careerGoals,
      meta: 'Frontend + Backend + Databases',
    },
  ]

  return (
    <section id="about" className="py-20 sm:py-24 relative">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeading
          eyebrow="About Me"
          title="Turning curiosity into functional web experiences"
          subtitle="A closer look at my educational foundation, practical internship experience, and the technologies I am building with."
        />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Narrative + Interests */}
          <motion.div
            initial={reducedMotion ? false : { opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.45 }}
            className="lg:col-span-5 glass-card glow-border rounded-3xl p-6 sm:p-8 space-y-6"
          >
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-wider text-purple-600 dark:text-purple-300">
                <Compass className="h-4 w-4" />
                Introduction
              </span>
              <span className="inline-flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
                <MapPin className="h-3.5 w-3.5 text-cyan-500" />
                {portfolioData.location}
              </span>
            </div>

            {portfolioData.profileImage && (
              <div className="flex items-center gap-4 rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-white/60 dark:bg-slate-950/60 p-3.5">
                <div className="h-16 w-16 shrink-0 overflow-hidden rounded-2xl p-[1.5px] bg-gradient-to-br from-purple-500 via-blue-500 to-cyan-400">
                  <img
                    src={portfolioData.profileImage}
                    alt={portfolioData.name}
                    loading="lazy"
                    className="h-full w-full rounded-[14px] object-cover object-top"
                  />
                </div>
                <div>
                  <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">
                    {portfolioData.name}
                  </h3>
                  <p className="text-xs font-medium text-purple-600 dark:text-cyan-300">
                    {portfolioData.title}
                  </p>
                  <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                    BCA Student • Intern @ {portfolioData.experience[0].company}
                  </p>
                </div>
              </div>
            )}

            <p className="text-base sm:text-lg text-slate-700 dark:text-slate-200 leading-relaxed">
              {portfolioData.aboutMe}
            </p>

            <div className="pt-4 border-t border-slate-200/80 dark:border-slate-800">
              <div className="flex items-center gap-2 font-mono text-xs uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-3">
                <Layers className="h-3.5 w-3.5 text-cyan-400" />
                Development Interests
              </div>
              <div className="flex flex-wrap gap-2">
                {portfolioData.interests.map((interest) => (
                  <span
                    key={interest}
                    className="rounded-xl border border-slate-200 dark:border-slate-700/80 bg-slate-100/80 dark:bg-slate-900/80 px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 hover:border-purple-500/60 hover:text-purple-600 dark:hover:text-cyan-300 transition-colors"
                  >
                    {interest}
                  </span>
                ))}
              </div>
            </div>
          </motion.div>

          {/* Animated Info Cards */}
          <div className="lg:col-span-7 grid grid-cols-1 gap-5">
            {infoCards.map((card, index) => {
              const Icon = card.icon
              return (
                <motion.article
                  key={card.title}
                  initial={reducedMotion ? false : { opacity: 0, x: 20 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: 0.4, delay: index * 0.08 }}
                  className="glass-card glow-border rounded-2xl p-6 hover:-translate-y-0.5 transition-transform"
                >
                  <div className="flex flex-col sm:flex-row sm:items-start gap-4">
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-slate-200/80 dark:border-slate-700/80 bg-slate-100 dark:bg-slate-900/90">
                      <Icon className={`h-6 w-6 ${card.accent}`} />
                    </div>
                    <div className="flex-1 space-y-1.5">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="font-mono text-xs uppercase tracking-wider text-slate-500 dark:text-slate-400">
                          {card.title}
                        </span>
                        <span className="font-mono text-xs text-purple-600 dark:text-cyan-300">
                          {card.meta}
                        </span>
                      </div>
                      <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                        {card.primary}
                      </h3>
                      <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                        {card.secondary}
                      </p>
                    </div>
                  </div>
                </motion.article>
              )
            })}
          </div>
        </div>
      </div>
    </section>
  )
}
