import { useState } from 'react'
import { motion } from 'framer-motion'
import { ArrowRight, Code, Database, Server, Wrench } from 'lucide-react'
import { SKILL_STAGES, skillCategories } from '../data/skills'
import { usePrefersReducedMotion } from '../hooks/useReducedMotion'
import SectionHeading from './SectionHeading'

const CATEGORY_ICONS = {
  frontend: Code,
  backend: Server,
  database: Database,
  tools: Wrench,
}

const STAGE_BADGE_COLORS = {
  'Practical Experience':
    'border-emerald-500/35 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300',
  Familiar:
    'border-cyan-500/35 bg-cyan-500/10 text-cyan-700 dark:text-cyan-300',
  Learning:
    'border-purple-500/35 bg-purple-500/10 text-purple-700 dark:text-purple-300',
  Beginner:
    'border-blue-500/35 bg-blue-500/10 text-blue-700 dark:text-blue-300',
}

export default function Skills() {
  const [selectedCategory, setSelectedCategory] = useState('all')
  const [focusedSkill, setFocusedSkill] = useState(null)
  const reducedMotion = usePrefersReducedMotion()

  const visibleCategories =
    selectedCategory === 'all'
      ? skillCategories
      : skillCategories.filter((cat) => cat.id === selectedCategory)

  return (
    <section id="skills" className="py-20 sm:py-24 relative">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeading
          eyebrow="Skills & Stack"
          title="Technologies I build and grow with"
          subtitle="Clear distinction between practical project/internship experience and skills I am actively learning—no fabricated proficiency percentages."
        />

        {/* Interactive Architecture Flow + Category Filter */}
        <div className="mb-10 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-5">
          {/* Category Filter Pills */}
          <div className="flex flex-wrap gap-2" role="tablist" aria-label="Filter skills by category">
            <button
              type="button"
              role="tab"
              aria-selected={selectedCategory === 'all'}
              onClick={() => setSelectedCategory('all')}
              className={`rounded-xl px-4 py-2 text-xs sm:text-sm font-medium transition-all ${
                selectedCategory === 'all'
                  ? 'bg-gradient-to-r from-purple-600 to-blue-600 text-white shadow-md'
                  : 'border border-slate-300/80 dark:border-slate-700/80 bg-white/70 dark:bg-slate-900/60 text-slate-700 dark:text-slate-300 hover:border-purple-500/50'
              }`}
            >
              All Categories
            </button>
            {skillCategories.map((cat) => {
              const Icon = CATEGORY_ICONS[cat.id]
              const active = selectedCategory === cat.id
              return (
                <button
                  key={cat.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setSelectedCategory(cat.id)}
                  className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs sm:text-sm font-medium transition-all ${
                    active
                      ? 'bg-gradient-to-r from-purple-600 to-blue-600 text-white shadow-md'
                      : 'border border-slate-300/80 dark:border-slate-700/80 bg-white/70 dark:bg-slate-900/60 text-slate-700 dark:text-slate-300 hover:border-purple-500/50'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  <span>{cat.title}</span>
                </button>
              )
            })}
          </div>

          {/* Interactive Full-Stack Pipeline Mini-Visualizer */}
          <div className="glass-card rounded-2xl px-4 py-2.5 flex flex-wrap items-center gap-2 text-xs font-mono">
            <span className="text-slate-500 dark:text-slate-400 mr-1">Stack Flow:</span>
            {['frontend', 'backend', 'database', 'tools'].map((step, i) => {
              const isHighlighted = selectedCategory === step || selectedCategory === 'all'
              return (
                <div key={step} className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setSelectedCategory(step)}
                    className={`rounded-lg px-2 py-1 capitalize transition-colors ${
                      isHighlighted
                        ? 'bg-purple-500/15 text-purple-600 dark:text-cyan-300 border border-purple-500/30'
                        : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    {step}
                  </button>
                  {i < 3 && <ArrowRight className="h-3 w-3 text-slate-400" />}
                </div>
              )
            })}
          </div>
        </div>

        {/* Categories Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {visibleCategories.map((category, catIdx) => {
            const Icon = CATEGORY_ICONS[category.id]
            return (
              <motion.div
                key={category.id}
                initial={reducedMotion ? false : { opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: 0.4, delay: catIdx * 0.06 }}
                className="glass-card glow-border rounded-3xl p-6 sm:p-7"
              >
                <div className="flex items-start justify-between gap-4 mb-6">
                  <div className="flex items-center gap-3">
                    <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-purple-500/20 to-cyan-500/20 border border-purple-500/30 text-purple-600 dark:text-cyan-300">
                      <Icon className="h-5 w-5" />
                    </div>
                    <div>
                      <h3 className="font-display text-xl font-bold text-slate-900 dark:text-white">
                        {category.title}
                      </h3>
                      <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
                        {category.subtitle}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Skills list with 4-Stage Mastery Stepper */}
                <div className="space-y-4">
                  {category.skills.map((skill) => {
                    const isFocused = focusedSkill === skill.name
                    return (
                      <div
                        key={skill.name}
                        onMouseEnter={() => setFocusedSkill(skill.name)}
                        onMouseLeave={() => setFocusedSkill(null)}
                        onClick={() => setFocusedSkill(isFocused ? null : skill.name)}
                        className="group rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-white/60 dark:bg-slate-950/50 p-4 hover:border-purple-500/50 transition-all cursor-pointer"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="font-display text-base font-semibold text-slate-900 dark:text-white">
                            {skill.name}
                          </span>
                          <span
                            className={`rounded-full border px-2.5 py-0.5 font-mono text-[11px] font-medium ${
                              STAGE_BADGE_COLORS[skill.stage] || ''
                            }`}
                          >
                            {skill.stage}
                          </span>
                        </div>

                        {/* 4-Stage Visual Segmented Bar */}
                        <div
                          className="mt-3 grid grid-cols-4 gap-1.5"
                          aria-label={`${skill.name} stage: ${skill.stage}`}
                        >
                          {SKILL_STAGES.map((stageName, stageIdx) => {
                            const active = stageIdx < skill.stageLevel
                            return (
                              <div
                                key={stageName}
                                title={stageName}
                                className={`h-1.5 rounded-full transition-all duration-300 ${
                                  active
                                    ? 'bg-gradient-to-r from-purple-500 via-blue-500 to-cyan-400'
                                    : 'bg-slate-200 dark:bg-slate-800'
                                }`}
                              />
                            )
                          })}
                        </div>

                        <p className="mt-2.5 text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                          {skill.note}
                        </p>
                      </div>
                    )
                  })}
                </div>
              </motion.div>
            )
          })}
        </div>

        {/* Stage Legend */}
        <div className="mt-8 flex flex-wrap items-center justify-center gap-3 text-xs text-slate-500 dark:text-slate-400 font-mono">
          <span>Stage Scale:</span>
          {SKILL_STAGES.map((stage, i) => (
            <span key={stage} className="inline-flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-gradient-to-r from-purple-500 to-cyan-400" />
              {i + 1}. {stage}
            </span>
          ))}
        </div>
      </div>
    </section>
  )
}
