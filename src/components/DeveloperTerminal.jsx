import { useEffect, useRef, useState } from 'react'
import { Terminal as TerminalIcon } from 'lucide-react'
import { portfolioData } from '../data/portfolio'
import { projectsData } from '../data/projects'
import { skillCategories } from '../data/skills'
import SectionHeading from './SectionHeading'

const SUGGESTED_COMMANDS = [
  'help',
  'about',
  'skills',
  'projects',
  'experience',
  'github',
  'contact',
  'clear',
]

function buildCommandOutput(cmd) {
  const normalized = cmd.trim().toLowerCase()

  switch (normalized) {
    case 'help':
      return [
        'Available commands:',
        '  help        Show all supported commands',
        '  about       Who is Darshan Tarsariya',
        '  skills      Categorized tech stack & learning stages',
        '  projects    Featured projects & tech stacks',
        '  experience  Current internship details',
        '  github      GitHub configuration & profile link',
        '  contact     Location, socials & contact guidance',
        '  clear       Clear terminal history',
      ]

    case 'about':
      return [
        `Name      : ${portfolioData.name}`,
        `Title     : ${portfolioData.title}`,
        `Location  : ${portfolioData.location}`,
        `Education : ${portfolioData.education.degree}`,
        `College   : ${portfolioData.education.college}`,
        '',
        portfolioData.aboutMe,
      ]

    case 'skills':
      return skillCategories.flatMap((cat) => [
        `[${cat.title.toUpperCase()}]`,
        ...cat.skills.map((s) => `  - ${s.name.padEnd(13)} :: ${s.stage}`),
      ])

    case 'projects':
      return projectsData.flatMap((p, idx) => [
        `${idx + 1}. ${p.title} — ${p.subtitle}`,
        `   Role  : ${p.role}`,
        `   Stack : ${p.techStack.join(', ')}`,
      ])

    case 'experience':
      return portfolioData.experience.flatMap((exp) => [
        `${exp.role} @ ${exp.company}`,
        `Start Date : ${exp.startDate}`,
        `Duration   : ${exp.duration}`,
        `Summary    : ${exp.description}`,
      ])

    case 'github':
      return [
        `Configured GitHub Handle : @${portfolioData.socials.githubUsername || 'not-set'}`,
        `Profile URL              : ${portfolioData.socials.githubUrl || 'Configure in src/data/portfolio.js'}`,
        'Tip: Scroll to the GitHub Live Feed section above to view real-time public repositories.',
      ]

    case 'contact':
      return [
        `Location : ${portfolioData.location}`,
        `GitHub   : ${portfolioData.socials.githubUrl || 'Not set in src/data/portfolio.js'}`,
        `LinkedIn : ${portfolioData.socials.linkedinUrl || 'Not set in src/data/portfolio.js'}`,
        `Email    : ${portfolioData.socials.email || 'Use the Contact Form below (#contact)'}`,
      ]

    case 'whoami':
      return [`darshan-tarsariya (${portfolioData.title})`]

    default:
      return [
        `Command not found: "${cmd}".`,
        'Type "help" or click one of the suggested commands above.',
      ]
  }
}

export default function DeveloperTerminal() {
  const [history, setHistory] = useState([
    {
      id: 'welcome',
      command: 'help',
      lines: buildCommandOutput('help'),
    },
  ])
  const [input, setInput] = useState('')
  const [cmdHistory, setCmdHistory] = useState(['help'])
  const [historyIdx, setHistoryIdx] = useState(-1)
  const [isTyping, setIsTyping] = useState(false)
  const scrollAreaRef = useRef(null)
  const inputRef = useRef(null)

  useEffect(() => {
    if (scrollAreaRef.current) {
      scrollAreaRef.current.scrollTop = scrollAreaRef.current.scrollHeight
    }
  }, [history])

  const executeCommand = (rawCmd) => {
    const cmd = rawCmd.trim()
    if (!cmd || isTyping) return

    if (cmd.toLowerCase() === 'clear') {
      setHistory([])
      setInput('')
      setCmdHistory((prev) => [cmd, ...prev])
      setHistoryIdx(-1)
      return
    }

    const fullLines = buildCommandOutput(cmd)
    const entryId = `${Date.now()}-${Math.random()}`

    setCmdHistory((prev) => [cmd, ...prev])
    setHistoryIdx(-1)
    setInput('')
    setIsTyping(true)

    // Progressive line-by-line typing animation
    setHistory((prev) => [...prev, { id: entryId, command: cmd, lines: [] }])

    let lineIndex = 0
    const interval = setInterval(() => {
      lineIndex += 1
      const slice = fullLines.slice(0, lineIndex)
      setHistory((prev) =>
        prev.map((item) => (item.id === entryId ? { ...item, lines: slice } : item))
      )
      if (lineIndex >= fullLines.length) {
        clearInterval(interval)
        setIsTyping(false)
      }
    }, 35)
  }

  const handleKeyDown = (e) => {
    if (e.key === 'ArrowUp') {
      e.preventDefault()
      if (cmdHistory.length === 0) return
      const next = Math.min(historyIdx + 1, cmdHistory.length - 1)
      setHistoryIdx(next)
      setInput(cmdHistory[next])
    } else if (e.key === 'ArrowDown') {
      e.preventDefault()
      if (historyIdx <= 0) {
        setHistoryIdx(-1)
        setInput('')
      } else {
        const next = historyIdx - 1
        setHistoryIdx(next)
        setInput(cmdHistory[next])
      }
    } else if (e.key === 'Tab') {
      e.preventDefault()
      const match = SUGGESTED_COMMANDS.find((c) => c.startsWith(input.trim().toLowerCase()))
      if (match) setInput(match)
    }
  }

  return (
    <section id="terminal" className="py-20 sm:py-24 relative">
      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
        <SectionHeading
          eyebrow="Developer Terminal"
          title="Explore via CLI"
          subtitle="Run commands, inspect my stack, or use Tab autocomplete and Up/Down history."
          align="center"
        />

        <div className="glass-card-strong glow-border overflow-hidden rounded-3xl shadow-2xl">
          {/* Terminal Window Header */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200/70 dark:border-slate-800 bg-slate-900 px-5 py-3.5 text-slate-200">
            <div className="flex items-center gap-2">
              <span className="h-3 w-3 rounded-full bg-rose-500" />
              <span className="h-3 w-3 rounded-full bg-amber-400" />
              <span className="h-3 w-3 rounded-full bg-emerald-400" />
              <span className="ml-2 inline-flex items-center gap-1.5 font-mono text-xs text-slate-400">
                <TerminalIcon className="h-3.5 w-3.5 text-cyan-400" />
                darshan@portfolio:~
              </span>
            </div>

            {/* Quick Command Chips */}
            <div className="flex flex-wrap gap-1.5">
              {SUGGESTED_COMMANDS.map((cmd) => (
                <button
                  key={cmd}
                  type="button"
                  onClick={() => executeCommand(cmd)}
                  className="rounded-lg border border-slate-700 bg-slate-800/80 px-2.5 py-1 font-mono text-[11px] text-slate-300 hover:border-cyan-400/60 hover:text-cyan-300 transition-colors"
                >
                  {cmd}
                </button>
              ))}
            </div>
          </div>

          {/* Terminal Output Area */}
          <div
            ref={scrollAreaRef}
            onClick={() => inputRef.current?.focus()}
            className="h-80 sm:h-96 overflow-y-auto bg-[#060914] p-5 font-mono text-xs sm:text-sm text-slate-200 space-y-4 cursor-text"
          >
            {history.length === 0 && (
              <div className="text-slate-500">
                Terminal cleared. Type <span className="text-cyan-300">help</span> to see commands.
              </div>
            )}

            {history.map((entry) => (
              <div key={entry.id} className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="text-emerald-400">darshan@dev</span>
                  <span className="text-slate-500">:~$</span>
                  <span className="text-cyan-300">{entry.command}</span>
                </div>
                <div className="pl-2 text-slate-300 whitespace-pre-wrap leading-relaxed">
                  {entry.lines.map((line, i) => (
                    <div key={i}>{line || '\u00A0'}</div>
                  ))}
                </div>
              </div>
            ))}

            {/* Prompt Input */}
            <form
              onSubmit={(e) => {
                e.preventDefault()
                executeCommand(input)
              }}
              className="flex items-center gap-2 pt-1"
            >
              <span className="text-emerald-400 shrink-0">darshan@dev</span>
              <span className="text-slate-500 shrink-0">:~$</span>
              <input
                ref={inputRef}
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="type a command (e.g. projects)..."
                aria-label="Developer terminal command input"
                autoComplete="off"
                spellCheck="false"
                className="w-full bg-transparent text-cyan-200 placeholder:text-slate-600 focus:outline-none"
              />
            </form>
          </div>
        </div>
      </div>
    </section>
  )
}
