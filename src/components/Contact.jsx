import { useState } from 'react'
import { motion } from 'framer-motion'
import {
  AlertCircle,
  CheckCircle2,
  Copy,
  ExternalLink,
  Github,
  Linkedin,
  Mail,
  MapPin,
  Phone,
  Send,
} from 'lucide-react'
import { usePortfolio } from '../context/PortfolioContext'
import { api } from '../services/api'
import { usePrefersReducedMotion } from '../hooks/useReducedMotion'
import SectionHeading from './SectionHeading'

export default function Contact({ onNotify }) {
  const { profile, experience } = usePortfolio()
  const reducedMotion = usePrefersReducedMotion()
  const [form, setForm] = useState({ name: '', email: '', subject: '', message: '' })
  const [errors, setErrors] = useState({})
  const [status, setStatus] = useState({ type: 'idle', message: '' })
  const [submitting, setSubmitting] = useState(false)

  if (!profile) return null

  const currentExp = experience?.[0]

  const validate = () => {
    const nextErrors = {}
    if (!form.name.trim() || form.name.trim().length < 2) {
      nextErrors.name = 'Please enter your name (at least 2 characters).'
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      nextErrors.email = 'Please enter a valid email address.'
    }
    if (!form.subject.trim() || form.subject.trim().length < 3) {
      nextErrors.subject = 'Please add a short subject (at least 3 characters).'
    }
    if (!form.message.trim() || form.message.trim().length < 10) {
      nextErrors.message = 'Please write a message of at least 10 characters.'
    }
    setErrors(nextErrors)
    return Object.keys(nextErrors).length === 0
  }

  const handleChange = (field) => (e) => {
    setForm((prev) => ({ ...prev, [field]: e.target.value }))
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: '' }))
    }
  }

  const handleCopyMessage = async () => {
    if (!validate()) return
    const formatted = `Name: ${form.name}\nEmail: ${form.email}\nSubject: ${form.subject}\n\n${form.message}`
    try {
      await navigator.clipboard.writeText(formatted)
      onNotify?.('Message copied to clipboard!')
    } catch {
      onNotify?.('Could not copy automatically. Please copy your message manually.')
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!validate()) return

    setSubmitting(true)
    setStatus({ type: 'idle', message: '' })

    try {
      const res = await api.post('/api/contact', {
        name: form.name.trim(),
        email: form.email.trim(),
        subject: form.subject.trim(),
        message: form.message.trim(),
      })
      setStatus({
        type: 'success',
        message: res?.message || 'Thank you! Your message has been sent successfully.',
      })
      setForm({ name: '', email: '', subject: '', message: '' })
    } catch (err) {
      setStatus({
        type: 'error',
        message: err?.message || 'Unable to send message right now. Please try again.',
      })
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <section id="contact" className="cms-section relative">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeading
          eyebrow="Contact"
          title="Let's build something together"
          subtitle="Have a question, project idea, or opportunity? Send a message or connect via social channels."
        />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <motion.div
            initial={reducedMotion ? false : { opacity: 0, x: -18 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.4 }}
            className="lg:col-span-5 space-y-5"
          >
            <div className="glass-card glow-border cms-radius-card p-6 sm:p-8 space-y-5">
              <h3 className="font-display text-xl font-bold text-slate-900 dark:text-white">
                Connect with {profile.shortName}
              </h3>
              <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                Currently based in {profile.location}
                {currentExp ? ` and working as a ${currentExp.role} at ${currentExp.company}` : ''}.
              </p>

              <div className="space-y-3 pt-2 text-sm">
                <div className="flex items-center gap-3 text-slate-700 dark:text-slate-200">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-purple-500/15 text-purple-500">
                    <MapPin className="h-4 w-4" />
                  </div>
                  <div>
                    <div className="text-xs text-slate-500 dark:text-slate-400">Location</div>
                    <div className="font-medium">{profile.location}</div>
                  </div>
                </div>

                {profile.socials?.email && (
                  <div className="flex items-center gap-3 text-slate-700 dark:text-slate-200">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-cyan-500/15 text-cyan-500">
                      <Mail className="h-4 w-4" />
                    </div>
                    <div>
                      <div className="text-xs text-slate-500 dark:text-slate-400">Direct Email</div>
                      <a
                        href={`mailto:${profile.socials.email}`}
                        className="font-medium hover:text-cyan-400 transition-colors"
                      >
                        {profile.socials.email}
                      </a>
                    </div>
                  </div>
                )}

                {profile.socials?.phone && (
                  <div className="flex items-center gap-3 text-slate-700 dark:text-slate-200">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-500/15 text-blue-500">
                      <Phone className="h-4 w-4" />
                    </div>
                    <div>
                      <div className="text-xs text-slate-500 dark:text-slate-400">Mobile</div>
                      <a
                        href={`tel:${profile.socials.phone.replace(/\s+/g, '')}`}
                        className="font-medium hover:text-cyan-400 transition-colors"
                      >
                        {profile.socials.phone}
                      </a>
                    </div>
                  </div>
                )}
              </div>

              <div className="pt-4 border-t border-slate-200/70 dark:border-slate-800 flex flex-wrap gap-2.5">
                {profile.socials?.githubUrl && (
                  <a
                    href={profile.socials.githubUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white/70 dark:bg-slate-900/70 px-4 py-2 text-xs font-medium text-slate-800 dark:text-slate-200 hover:border-purple-500/60 transition-colors"
                  >
                    <Github className="h-4 w-4" />
                    GitHub
                  </a>
                )}

                {profile.socials?.linkedinUrl && (
                  <a
                    href={profile.socials.linkedinUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white/70 dark:bg-slate-900/70 px-4 py-2 text-xs font-medium text-slate-800 dark:text-slate-200 hover:border-blue-500/60 transition-colors"
                  >
                    <Linkedin className="h-4 w-4" />
                    LinkedIn
                  </a>
                )}

                {(profile.socials?.otherLinks || []).map((link) => (
                  <a
                    key={link.label}
                    href={link.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white/70 dark:bg-slate-900/70 px-4 py-2 text-xs font-medium text-slate-800 dark:text-slate-200 hover:border-cyan-500/60 transition-colors"
                  >
                    <span>{link.label}</span>
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                ))}
              </div>
            </div>
          </motion.div>

          <motion.div
            initial={reducedMotion ? false : { opacity: 0, x: 18 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.4 }}
            className="lg:col-span-7 glass-card-strong glow-border cms-radius-card p-6 sm:p-8"
          >
            <form onSubmit={handleSubmit} noValidate className="space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div>
                  <label
                    htmlFor="contact-name"
                    className="block text-xs font-mono uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-2"
                  >
                    Name
                  </label>
                  <input
                    id="contact-name"
                    type="text"
                    value={form.name}
                    onChange={handleChange('name')}
                    placeholder="Your full name"
                    className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white/80 dark:bg-slate-950/70 px-4 py-3 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:border-purple-500 focus:outline-none"
                  />
                  {errors.name && <p className="mt-1.5 text-xs text-rose-500">{errors.name}</p>}
                </div>

                <div>
                  <label
                    htmlFor="contact-email"
                    className="block text-xs font-mono uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-2"
                  >
                    Email
                  </label>
                  <input
                    id="contact-email"
                    type="email"
                    value={form.email}
                    onChange={handleChange('email')}
                    placeholder="you@example.com"
                    className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white/80 dark:bg-slate-950/70 px-4 py-3 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:border-purple-500 focus:outline-none"
                  />
                  {errors.email && <p className="mt-1.5 text-xs text-rose-500">{errors.email}</p>}
                </div>
              </div>

              <div>
                <label
                  htmlFor="contact-subject"
                  className="block text-xs font-mono uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-2"
                >
                  Subject
                </label>
                <input
                  id="contact-subject"
                  type="text"
                  value={form.subject}
                  onChange={handleChange('subject')}
                  placeholder="Project inquiry, collaboration, or hello"
                  className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white/80 dark:bg-slate-950/70 px-4 py-3 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:border-purple-500 focus:outline-none"
                />
                {errors.subject && <p className="mt-1.5 text-xs text-rose-500">{errors.subject}</p>}
              </div>

              <div>
                <label
                  htmlFor="contact-message"
                  className="block text-xs font-mono uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-2"
                >
                  Message
                </label>
                <textarea
                  id="contact-message"
                  rows={5}
                  value={form.message}
                  onChange={handleChange('message')}
                  placeholder="Tell me a little about what you're looking to build or discuss..."
                  className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white/80 dark:bg-slate-950/70 px-4 py-3 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:border-purple-500 focus:outline-none resize-y"
                />
                {errors.message && <p className="mt-1.5 text-xs text-rose-500">{errors.message}</p>}
              </div>

              {status.type !== 'idle' && (
                <div
                  role="alert"
                  className={`flex items-start gap-2.5 rounded-2xl border p-3.5 text-xs sm:text-sm ${
                    status.type === 'success'
                      ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-200'
                      : 'border-rose-500/40 bg-rose-500/10 text-rose-700 dark:text-rose-200'
                  }`}
                >
                  {status.type === 'success' ? (
                    <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5" />
                  ) : (
                    <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                  )}
                  <span>{status.message}</span>
                </div>
              )}

              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex items-center gap-2 rounded-2xl cms-gradient-bg px-6 py-3.5 text-sm font-semibold text-white shadow-[0_10px_28px_-8px_rgba(124,58,237,0.5)] hover:opacity-95 disabled:opacity-60 transition-opacity"
                >
                  <Send className="h-4 w-4" />
                  <span>{submitting ? 'Sending...' : 'Send Message'}</span>
                </button>

                <button
                  type="button"
                  onClick={handleCopyMessage}
                  className="inline-flex items-center gap-2 rounded-2xl border border-slate-300 dark:border-slate-700 px-4 py-3.5 text-sm font-medium text-slate-700 dark:text-slate-200 hover:border-purple-500/60 transition-colors"
                >
                  <Copy className="h-4 w-4" />
                  <span>Copy Message</span>
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      </div>
    </section>
  )
}
