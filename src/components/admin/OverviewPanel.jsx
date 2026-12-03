import { Briefcase, FolderGit2, GraduationCap, Layers, Mail, Sparkles } from 'lucide-react'
import { AdminCard, StatusBadge } from './AdminUI'

export default function OverviewPanel({ dashboard, onNavigateTab }) {
  const counts = dashboard?.counts || {}
  const recentMessages = dashboard?.recentMessages || []

  const statCards = [
    {
      label: 'Projects',
      value: counts.totalProjects ?? 0,
      sub: `${counts.publishedProjects ?? 0} Published • ${counts.draftProjects ?? 0} Draft`,
      icon: FolderGit2,
      color: 'text-purple-500 bg-purple-500/10',
      tab: 'projects',
    },
    {
      label: 'Skills',
      value: counts.totalSkills ?? 0,
      sub: `${counts.publishedSkills ?? 0} Published`,
      icon: Layers,
      color: 'text-blue-500 bg-blue-500/10',
      tab: 'skills',
    },
    {
      label: 'Experience',
      value: counts.totalExperience ?? 0,
      sub: `${counts.totalEducation ?? 0} Education Records`,
      icon: Briefcase,
      color: 'text-cyan-500 bg-cyan-500/10',
      tab: 'experience',
    },
    {
      label: 'Contact Messages',
      value: counts.totalMessages ?? 0,
      sub: `${counts.unreadMessages ?? 0} Unread`,
      icon: Mail,
      color: 'text-emerald-500 bg-emerald-500/10',
      tab: 'messages',
    },
  ]

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {statCards.map((card) => {
          const Icon = card.icon
          return (
            <button
              key={card.label}
              type="button"
              onClick={() => onNavigateTab(card.tab)}
              className="text-left rounded-2xl border border-slate-200 dark:border-slate-800 bg-white/90 dark:bg-slate-900/75 p-5 hover:border-purple-500/50 transition-colors"
            >
              <div className="flex items-center justify-between">
                <span className="font-mono text-xs uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  {card.label}
                </span>
                <div className={`flex h-9 w-9 items-center justify-center rounded-xl ${card.color}`}>
                  <Icon className="h-4 w-4" />
                </div>
              </div>
              <div className="mt-3 font-display text-3xl font-bold text-slate-900 dark:text-white">
                {card.value}
              </div>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{card.sub}</p>
            </button>
          )
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <AdminCard
          title="Recent Contact Messages"
          description="Latest inquiries submitted through your public portfolio contact form."
          className="lg:col-span-7"
          action={
            <button
              type="button"
              onClick={() => onNavigateTab('messages')}
              className="text-xs font-mono text-purple-600 dark:text-cyan-300 hover:underline"
            >
              View All →
            </button>
          }
        >
          {recentMessages.length === 0 ? (
            <p className="text-sm text-slate-500 dark:text-slate-400 py-6 text-center">
              No contact messages received yet.
            </p>
          ) : (
            <div className="space-y-3">
              {recentMessages.map((msg) => (
                <div
                  key={msg._id}
                  onClick={() => onNavigateTab('messages')}
                  className="cursor-pointer rounded-xl border border-slate-200/80 dark:border-slate-800 p-3.5 hover:border-purple-500/50 transition-colors"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-semibold text-sm text-slate-900 dark:text-white">
                      {msg.subject}
                    </span>
                    <StatusBadge
                      published={msg.read}
                      activeLabel="Read"
                      draftLabel="Unread"
                    />
                  </div>
                  <div className="mt-1 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
                    <span>
                      {msg.name} ({msg.email})
                    </span>
                    <span className="font-mono">
                      {new Date(msg.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </AdminCard>

        <AdminCard
          title="CMS Quick Status"
          description="Snapshot of your live site configuration."
          className="lg:col-span-5"
        >
          <div className="space-y-3 text-sm">
            <div className="flex items-center justify-between rounded-xl border border-slate-200/80 dark:border-slate-800 px-3.5 py-2.5">
              <span className="text-slate-600 dark:text-slate-300">Active Profile</span>
              <span className="font-semibold text-slate-900 dark:text-white">
                {dashboard?.profileSummary?.name || 'Darshan Tarsariya'}
              </span>
            </div>
            <div className="flex items-center justify-between rounded-xl border border-slate-200/80 dark:border-slate-800 px-3.5 py-2.5">
              <span className="text-slate-600 dark:text-slate-300">Availability Badge</span>
              <StatusBadge
                published={Boolean(dashboard?.profileSummary?.availability?.active)}
                activeLabel="Visible"
                draftLabel="Hidden"
              />
            </div>
            <div className="flex items-center justify-between rounded-xl border border-slate-200/80 dark:border-slate-800 px-3.5 py-2.5">
              <span className="text-slate-600 dark:text-slate-300">Resume Button</span>
              <StatusBadge
                published={Boolean(dashboard?.profileSummary?.resumeVisible)}
                activeLabel="Enabled"
                draftLabel="Hidden"
              />
            </div>
            <div className="flex items-center justify-between rounded-xl border border-slate-200/80 dark:border-slate-800 px-3.5 py-2.5">
              <span className="text-slate-600 dark:text-slate-300">Visible Sections</span>
              <span className="font-mono text-xs text-cyan-600 dark:text-cyan-300">
                {dashboard?.settingsSummary?.visibleSections ?? 0} /{' '}
                {dashboard?.settingsSummary?.totalSections ?? 0}
              </span>
            </div>

            <div className="pt-2 grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => onNavigateTab('education')}
                className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-300 dark:border-slate-700 px-3 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 hover:border-purple-500"
              >
                <GraduationCap className="h-3.5 w-3.5 text-purple-500" />
                Education
              </button>
              <button
                type="button"
                onClick={() => onNavigateTab('settings')}
                className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-300 dark:border-slate-700 px-3 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 hover:border-cyan-500"
              >
                <Sparkles className="h-3.5 w-3.5 text-cyan-500" />
                Theme &amp; Layout
              </button>
            </div>
          </div>
        </AdminCard>
      </div>
    </div>
  )
}
