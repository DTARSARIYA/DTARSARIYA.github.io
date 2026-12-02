import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Bot, Send, Sparkles, User, X } from 'lucide-react'
import { portfolioData } from '../data/portfolio'
import { projectsData } from '../data/projects'
import { skillCategories } from '../data/skills'

const QUICK_PROMPTS = [
  "Who is Darshan?",
  "What are Darshan's skills?",
  "Tell me about Cortex Pay",
  "Current internship?",
  "How to contact Darshan?",
]

/**
 * Local Knowledge Base Responder
 * Designed with an async interface so a real AI API endpoint
 * can replace or augment this function later without changing the UI.
 */
async function resolveAssistantReply(query) {
  const q = query.toLowerCase()

  if (q.includes('cortex')) {
    const cortex = projectsData.find((p) => p.id === 'cortex-pay')
    return `${cortex.title} (${cortex.subtitle}): ${cortex.description} Tech stack: ${cortex.techStack.join(', ')}. Role: ${cortex.role}.`
  }

  if (q.includes('habit')) {
    const habit = projectsData.find((p) => p.id === 'habit-tracker')
    return `${habit.title}: ${habit.description} Built using ${habit.techStack.join(', ')}.`
  }

  if (q.includes('project')) {
    const list = projectsData.map((p) => `• ${p.title} (${p.techStack.join(', ')})`).join('\n')
    return `Here are Darshan's featured projects:\n${list}\n\nYou can click "View Details" on any card in the Projects section to see architecture notes.`
  }

  if (q.includes('skill') || q.includes('tech') || q.includes('stack')) {
    const summary = skillCategories
      .map((c) => `${c.title}: ${c.skills.map((s) => `${s.name} (${s.stage})`).join(', ')}`)
      .join('\n')
    return `Darshan's technical stack:\n${summary}`
  }

  if (q.includes('intern') || q.includes('firevy') || q.includes('experience') || q.includes('work')) {
    const exp = portfolioData.experience[0]
    return `Darshan is currently a ${exp.role} at ${exp.company} (started ${exp.startDate}, duration: ${exp.duration}). ${exp.description}`
  }

  if (q.includes('education') || q.includes('college') || q.includes('bca') || q.includes('degree')) {
    return `Darshan is pursuing a ${portfolioData.education.degree} at ${portfolioData.education.college} in ${portfolioData.location}.`
  }

  if (q.includes('contact') || q.includes('email') || q.includes('hire') || q.includes('reach')) {
    return `You can reach Darshan using the Contact form at the bottom of the page (#contact). Location: ${portfolioData.location}. GitHub: ${portfolioData.socials.githubUrl || 'configurable in portfolio.js'}.`
  }

  if (q.includes('who') || q.includes('about') || q.includes('darshan') || q.includes('background')) {
    return `${portfolioData.name} is an ${portfolioData.title} from ${portfolioData.location}, currently studying ${portfolioData.education.degree} at ${portfolioData.education.college} and working as a ${portfolioData.experience[0].role} at ${portfolioData.experience[0].company}.`
  }

  return `I answer questions from Darshan's verified local portfolio knowledge base! Try asking about his background, education, skills, Cortex Pay, Habit Tracker, Firevy.co internship, or contact info.`
}

export default function AIAssistant({ open, onToggle }) {
  const [messages, setMessages] = useState([
    {
      id: 'intro',
      role: 'assistant',
      text: `Hi! I'm Ask Darshan — a local knowledge-base assistant grounded in Darshan's real portfolio data. Ask me about his skills, projects, Firevy.co internship, or background!`,
    },
  ])
  const [input, setInput] = useState('')
  const [thinking, setThinking] = useState(false)
  const listRef = useRef(null)

  useEffect(() => {
    if (listRef.current) {
      listRef.current.scrollTop = listRef.current.scrollHeight
    }
  }, [messages, open])

  const sendMessage = async (text) => {
    const trimmed = text.trim()
    if (!trimmed || thinking) return

    const userMsg = { id: `u-${Date.now()}`, role: 'user', text: trimmed }
    setMessages((prev) => [...prev, userMsg])
    setInput('')
    setThinking(true)

    const reply = await resolveAssistantReply(trimmed)
    setMessages((prev) => [
      ...prev,
      { id: `a-${Date.now()}`, role: 'assistant', text: reply },
    ])
    setThinking(false)
  }

  return (
    <div className="fixed bottom-5 right-5 z-40">
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 18, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 18, scale: 0.95 }}
            transition={{ duration: 0.2 }}
            className="mb-3 w-[calc(100vw-2.5rem)] sm:w-96 glass-card-strong glow-border overflow-hidden rounded-3xl shadow-2xl"
            role="dialog"
            aria-label="Ask Darshan Portfolio Assistant"
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b border-slate-200/70 dark:border-slate-800 bg-gradient-to-r from-purple-600/15 via-blue-600/15 to-cyan-500/15 px-4 py-3.5">
              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-purple-600 to-cyan-500 text-white">
                  <Bot className="h-4 w-4" />
                </div>
                <div>
                  <h3 className="font-display text-sm font-bold text-slate-900 dark:text-white">
                    Ask Darshan
                  </h3>
                  <p className="font-mono text-[10px] text-slate-500 dark:text-cyan-300">
                    Local Knowledge Base • API-Ready
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={onToggle}
                aria-label="Close Ask Darshan assistant"
                className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-200/60 dark:hover:bg-slate-800"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Messages */}
            <div ref={listRef} className="h-72 overflow-y-auto p-4 space-y-3 text-xs sm:text-sm">
              {messages.map((m) => (
                <div
                  key={m.id}
                  className={`flex items-start gap-2.5 ${
                    m.role === 'user' ? 'flex-row-reverse' : ''
                  }`}
                >
                  <div
                    className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg ${
                      m.role === 'user'
                        ? 'bg-purple-600 text-white'
                        : 'bg-slate-200 dark:bg-slate-800 text-cyan-600 dark:text-cyan-300'
                    }`}
                  >
                    {m.role === 'user' ? <User className="h-3.5 w-3.5" /> : <Sparkles className="h-3.5 w-3.5" />}
                  </div>
                  <div
                    className={`max-w-[80%] rounded-2xl px-3.5 py-2.5 whitespace-pre-line leading-relaxed ${
                      m.role === 'user'
                        ? 'bg-gradient-to-r from-purple-600 to-blue-600 text-white'
                        : 'border border-slate-200/80 dark:border-slate-800 bg-white/80 dark:bg-slate-900/90 text-slate-700 dark:text-slate-200'
                    }`}
                  >
                    {m.text}
                  </div>
                </div>
              ))}
            </div>

            {/* Quick Prompt Chips */}
            <div className="flex gap-1.5 overflow-x-auto px-4 pb-2">
              {QUICK_PROMPTS.map((q) => (
                <button
                  key={q}
                  type="button"
                  onClick={() => sendMessage(q)}
                  className="shrink-0 rounded-full border border-slate-300/80 dark:border-slate-700 bg-white/70 dark:bg-slate-900/80 px-2.5 py-1 text-[11px] text-slate-700 dark:text-slate-300 hover:border-purple-500/60 transition-colors"
                >
                  {q}
                </button>
              ))}
            </div>

            {/* Input */}
            <form
              onSubmit={(e) => {
                e.preventDefault()
                sendMessage(input)
              }}
              className="flex items-center gap-2 border-t border-slate-200/70 dark:border-slate-800 p-3"
            >
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask about skills, projects..."
                aria-label="Ask Darshan a question"
                className="flex-1 rounded-xl border border-slate-300/80 dark:border-slate-700 bg-white/80 dark:bg-slate-950/70 px-3 py-2 text-xs sm:text-sm text-slate-900 dark:text-slate-100 focus:border-purple-500 focus:outline-none"
              />
              <button
                type="submit"
                aria-label="Send message"
                className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-r from-purple-600 to-blue-600 text-white hover:opacity-95"
              >
                <Send className="h-4 w-4" />
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Floating Toggle Button */}
      <button
        type="button"
        onClick={onToggle}
        aria-label={open ? 'Close Ask Darshan' : 'Open Ask Darshan Assistant'}
        className="ml-auto flex items-center gap-2 rounded-full bg-gradient-to-r from-purple-600 via-blue-600 to-cyan-500 px-4 py-3 text-sm font-semibold text-white shadow-[0_10px_30px_rgba(124,58,237,0.5)] hover:scale-[1.03] transition-transform"
      >
        <Bot className="h-4 w-4" />
        <span>Ask Darshan</span>
      </button>
    </div>
  )
}
