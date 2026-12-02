import { motion } from 'framer-motion'
import { usePrefersReducedMotion } from '../hooks/useReducedMotion'

export default function SectionHeading({ eyebrow, title, subtitle, align = 'left' }) {
  const reducedMotion = usePrefersReducedMotion()
  const centered = align === 'center'

  return (
    <motion.div
      initial={reducedMotion ? false : { opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.3 }}
      transition={{ duration: 0.45, ease: 'easeOut' }}
      className={`mb-12 ${centered ? 'text-center mx-auto max-w-2xl' : 'max-w-2xl'}`}
    >
      {eyebrow && (
        <span className="inline-flex items-center gap-2 rounded-full border border-purple-500/30 bg-purple-500/10 px-3 py-1 font-mono text-xs font-medium tracking-wider uppercase text-purple-600 dark:text-purple-300 mb-3">
          <span className="h-1.5 w-1.5 rounded-full bg-cyan-400" />
          {eyebrow}
        </span>
      )}
      <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-slate-900 dark:text-white">
        {title}
      </h2>
      {subtitle && (
        <p className="mt-3 text-base sm:text-lg text-slate-600 dark:text-slate-300 leading-relaxed">
          {subtitle}
        </p>
      )}
    </motion.div>
  )
}
