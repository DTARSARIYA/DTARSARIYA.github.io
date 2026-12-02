import { useState } from 'react'
import emailjs from '@emailjs/browser'
import { motion } from 'framer-motion'
import {
  AlertCircle,
  CheckCircle2,
  Copy,
  Github,
  Linkedin,
  Mail,
  MapPin,
  Phone,
  Send,
} from 'lucide-react'
import { portfolioData } from '../data/portfolio'
import { usePrefersReducedMotion } from '../hooks/useReducedMotion'
import SectionHeading from './SectionHeading'

export default function Contact({ onNotify }) {
  const reducedMotion = usePrefersReducedMotion()
  const [form, setForm] = useState({ name: '', email: '', subject: '', message: '' })
  const [errors, setErrors] = useState({})
  const [status, setStatus] = useState({ type: 'idle', message: '' })
  const [submitting, setSubmitting] = useState(false)

  const { serviceId, templateId, publicKey } = portfolioData.emailConfig
  const isEmailJsConfigured = Boolean(serviceId && templateId && publicKey)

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

    if (!isEmailJsConfigured) {
      const targetEmail = portfolioData.socials.email
      if (targetEmail) {
        const subject = encodeURIComponent(form.subject.trim())
        const body = encodeURIComponent(
          `Hi Darshan,\n\n${form.message.trim()}\n\n---\nFrom: ${form.name.trim()}\nEmail: ${form.email.trim()}`
        )
        window.location.href = `mailto:${targetEmail}?subject=${subject}&body=${body}`
        setStatus({
          type: 'success',
          message: `Your email app has been opened to send this message directly to ${targetEmail}.`,
        })
        setForm({ name: '', email: '', subject: '', message: '' })
      } else {
        setStatus({
          type: 'error',
          message: 'No recipient email or EmailJS credentials are configured yet.',
        })
      }
      return
    }

    setSubmitting(true)
    setStatus({ type: 'idle', message: '' })

    try {
      await emailjs.send(
        serviceId,
        templateId,
        {
          from_name: form.name,
          from_email: form.email,
          subject: form.subject,
          message: form.message,
        },
        { publicKey }
      )
      setStatus({
        type: 'success',
        message: 'Thank you! Your message has been sent successfully.',
      })
      setForm({ name: '', email: '', subject: '', message: '' })
    } catch (err) {
      setStatus({
        type: 'error',
        message:
          err?.text ||
          'Failed to send message via EmailJS. Verify your service/template/public key configuration.',
      })
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <section id="contact" className="py-20 sm:py-24 relative">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeading
          eyebrow="Contact"
          title="Let's build something together"
          subtitle="Have a question, project idea, or opportunity? Send a message or connect via social channels."
        />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left: Info & Socials */}
          <motion.div
            initial={reducedMotion ? false : { opacity: 0, x: -18 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.4 }}
            className="lg:col-span-5 space-y-5"
          >
            <div className="glass-card glow-border rounded-3xl p-6 sm:p-8 space-y-5">
              <h3 className="font-display text-xl font-bold text-slate-900 dark:text-white">
                Connect with {portfolioData.shortName}
              </h3>
              <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                Currently based in {portfolioData.location} and working as a{' '}
                {portfolioData.experience[0].role} at {portfolioData.experience[0].company}.
              </p>

              <div className="space-y-3 pt-2 text-sm">
                <div className="flex items-center gap-3 text-slate-700 dark:text-slate-200">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-purple-500/15 text-purple-500">
                    <MapPin className="h-4 w-4" />
                  </div>
                  <div>
                    <div className="text-xs text-slate-500 dark:text-slate-400">Location</div>
                    <div className="font-medium">{portfolioData.location}</div>
                  </div>
                </div>

                <div className="flex items-center gap-3 text-slate-700 dark:text-slate-200">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-cyan-500/15 text-cyan-500">
                    <Mail className="h-4 w-4" />
                  </div>
                  <div>
                    <div className="text-xs text-slate-500 dark:text-slate-400">Direct Email</div>
                    {portfolioData.socials.email ? (
                      <a
                        href={`mailto:${portfolioData.socials.email}`}
                        className="font-medium hover:text-cyan-400 transition-colors"
                      >
                        {portfolioData.socials.email}
                      </a>
                    ) : (
                      <div className="font-mono text-xs text-slate-500 dark:text-slate-400">
                        Configure socials.email in portfolio.js
                      </div>
                    )}
                  </div>
                </div>

                {portfolioData.socials.phone && (
                  <div className="flex items-center gap-3 text-slate-700 dark:text-slate-200">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-500/15 text-blue-500">
                      <Phone className="h-4 w-4" />
                    </div>
                    <div>
                      <div className="text-xs text-slate-500 dark:text-slate-400">Mobile</div>
                      <a
                        href={`tel:${portfolioData.socials.phone.replace(/\s+/g, '')}`}
                        className="font-medium hover:text-cyan-400 transition-colors"
                      >
                        {portfolioData.socials.phone}
                      </a>
                    </div>
                  </div>
                )}
              </div>

              {/* Social Links */}
              <div className="pt-4 border-t border-slate-200/70 dark:border-slate-800 flex flex-wrap gap-2.5">
                {portfolioData.socials.githubUrl ? (
                  <a
                    href={portfolioData.socials.githubUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white/70 dark:bg-slate-900/70 px-4 py-2 text-xs font-medium text-slate-800 dark:text-slate-200 hover:border-purple-500/60 transition-colors"
                  >
                    <Github className="h-4 w-4" />
                    GitHub
                  </a>
                ) : null}

                {portfolioData.socials.linkedinUrl ? (
                  <a
                    href={portfolioData.socials.linkedinUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white/70 dark:bg-slate-900/70 px-4 py-2 text-xs font-medium text-slate-800 dark:text-slate-200 hover:border-blue-500/60 transition-colors"
                  >
                    <Linkedin className="h-4 w-4" />
                    LinkedIn
                  </a>
                ) : (
                  <button
                    type="button"
                    onClick={() =>
                      onNotify?.('Add your LinkedIn URL in src/data/portfolio.js under socials.linkedinUrl.')
                    }
                    className="inline-flex items-center gap-2 rounded-xl border border-dashed border-slate-300 dark:border-slate-700 px-4 py-2 text-xs font-medium text-slate-500 dark:text-slate-400 hover:border-blue-500/60 transition-colors"
                  >
                    <Linkedin className="h-4 w-4" />
                    Add LinkedIn URL
                  </button>
                )}
              </div>
            </div>
          </motion.div>

          {/* Right: Contact Form */}
          <motion.div
            initial={reducedMotion ? false : { opacity: 0, x: 18 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.4 }}
            className="lg:col-span-7 glass-card-strong glow-border rounded-3xl p-6 sm:p-8"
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
                  {errors.name && (
                    <p className="mt-1.5 text-xs text-rose-500">{errors.name}</p>
                  )}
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
                  {errors.email && (
                    <p className="mt-1.5 text-xs text-rose-500">{errors.email}</p>
                  )}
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
                {errors.subject && (
                  <p className="mt-1.5 text-xs text-rose-500">{errors.subject}</p>
                )}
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
                {errors.message && (
                  <p className="mt-1.5 text-xs text-rose-500">{errors.message}</p>
                )}
              </div>

              {status.type !== 'idle' && (
                <div
                  role="alert"
                  className={`flex items-start gap-2.5 rounded-2xl border p-3.5 text-xs sm:text-sm ${
                    status.type === 'success'
                      ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-200'
                      : status.type === 'error'
                      ? 'border-rose-500/40 bg-rose-500/10 text-rose-700 dark:text-rose-200'
                      : 'border-cyan-500/40 bg-cyan-500/10 text-cyan-800 dark:text-cyan-200'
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
                  className="inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-purple-600 via-blue-600 to-cyan-500 px-6 py-3.5 text-sm font-semibold text-white shadow-[0_10px_28px_-8px_rgba(124,58,237,0.5)] hover:opacity-95 disabled:opacity-60 transition-opacity"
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
