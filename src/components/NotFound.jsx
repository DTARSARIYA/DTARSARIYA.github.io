import { Link } from 'react-router-dom'
import { ArrowLeft, Terminal } from 'lucide-react'

export default function NotFound() {
  return (
    <main className="min-h-screen flex items-center justify-center px-4 py-20">
      <div className="glass-card-strong glow-border max-w-lg w-full rounded-3xl p-8 sm:p-10 text-center space-y-5">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-purple-500/15 text-purple-500 dark:text-cyan-300">
          <Terminal className="h-7 w-7" />
        </div>
        <p className="font-mono text-xs uppercase tracking-widest text-purple-600 dark:text-cyan-300">
          Error 404 • Route Not Found
        </p>
        <h1 className="font-display text-4xl sm:text-5xl font-bold text-slate-900 dark:text-white">
          Page Outside Orbit
        </h1>
        <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
          The route you requested does not exist in this portfolio workspace. Let&apos;s navigate back home.
        </p>
        <Link
          to="/"
          className="inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-purple-600 via-blue-600 to-cyan-500 px-6 py-3 text-sm font-semibold text-white shadow-lg hover:opacity-95 transition-opacity"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Portfolio
        </Link>
      </div>
    </main>
  )
}
