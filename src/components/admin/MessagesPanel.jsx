import { useCallback, useEffect, useState } from 'react'
import { Loader2, Mail, MailOpen, Trash2 } from 'lucide-react'
import { api } from '../../services/api'
import { AdminCard, ConfirmDialog, EmptyState, StatusBadge } from './AdminUI'

export default function MessagesPanel({ onNotify, onSaved }) {
  const [messages, setMessages] = useState([])
  const [selected, setSelected] = useState(null)
  const [loading, setLoading] = useState(true)
  const [busy, setBusy] = useState(false)
  const [deleteTarget, setDeleteTarget] = useState(null)

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const res = await api.get('/api/admin/messages')
      const list = res.data || []
      setMessages(list)
      setSelected((prev) => (prev ? list.find((m) => m._id === prev._id) || list[0] || null : list[0] || null))
    } catch (err) {
      onNotify(err.message, 'error')
    } finally {
      setLoading(false)
    }
  }, [onNotify])

  useEffect(() => {
    load()
  }, [load])

  const handleToggleRead = async (msg) => {
    setBusy(true)
    try {
      const res = await api.patch(`/api/admin/messages/${msg._id}`, { read: !msg.read })
      onNotify(res.message)
      await load()
      onSaved?.()
    } catch (err) {
      onNotify(err.message, 'error')
    } finally {
      setBusy(false)
    }
  }

  const handleDelete = async () => {
    if (!deleteTarget) return
    setBusy(true)
    try {
      await api.delete(`/api/admin/messages/${deleteTarget._id}`)
      onNotify('Message deleted!')
      setDeleteTarget(null)
      await load()
      onSaved?.()
    } catch (err) {
      onNotify(err.message, 'error')
    } finally {
      setBusy(false)
    }
  }

  return (
    <AdminCard
      title="Contact Messages"
      description="Read, mark as read/unread, or delete messages submitted from your portfolio contact form."
    >
      {loading ? (
        <div className="flex justify-center py-12 text-slate-500">
          <Loader2 className="h-5 w-5 animate-spin mr-2" /> Loading messages...
        </div>
      ) : messages.length === 0 ? (
        <EmptyState
          icon={Mail}
          title="No messages yet"
          description="Messages sent via the public portfolio Contact form will appear here."
        />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* Inbox list */}
          <div className="lg:col-span-5 space-y-2.5 max-h-[540px] overflow-y-auto pr-1">
            {messages.map((m) => {
              const isSelected = selected?._id === m._id
              return (
                <button
                  key={m._id}
                  type="button"
                  onClick={() => setSelected(m)}
                  className={`w-full text-left rounded-xl border p-3.5 transition-colors ${
                    isSelected
                      ? 'border-purple-500 bg-purple-500/10'
                      : 'border-slate-200 dark:border-slate-800 hover:border-purple-500/50'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-semibold text-sm text-slate-900 dark:text-white truncate">
                      {m.name}
                    </span>
                    <StatusBadge published={m.read} activeLabel="Read" draftLabel="Unread" />
                  </div>
                  <div className="mt-1 text-xs font-medium text-slate-700 dark:text-slate-300 truncate">
                    {m.subject}
                  </div>
                  <div className="mt-1 flex items-center justify-between text-[11px] font-mono text-slate-500">
                    <span className="truncate">{m.email}</span>
                    <span>{new Date(m.createdAt).toLocaleDateString()}</span>
                  </div>
                </button>
              )
            })}
          </div>

          {/* Detail reader */}
          <div className="lg:col-span-7">
            {selected ? (
              <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 p-5 sm:p-6 space-y-4">
                <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-200 dark:border-slate-800 pb-4">
                  <div>
                    <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                      {selected.subject}
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                      From <span className="font-medium text-slate-700 dark:text-slate-200">{selected.name}</span>{' '}
                      (&lt;<a href={`mailto:${selected.email}`} className="underline hover:text-cyan-400">{selected.email}</a>&gt;)
                    </p>
                    <p className="text-[11px] font-mono text-slate-400 mt-0.5">
                      Received {new Date(selected.createdAt).toLocaleString()}
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => handleToggleRead(selected)}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 dark:border-slate-700 px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 hover:border-purple-500"
                    >
                      {selected.read ? <Mail className="h-3.5 w-3.5" /> : <MailOpen className="h-3.5 w-3.5" />}
                      <span>{selected.read ? 'Mark Unread' : 'Mark Read'}</span>
                    </button>
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => setDeleteTarget(selected)}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-rose-500/30 px-3 py-1.5 text-xs font-medium text-rose-500 hover:bg-rose-500/10"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      <span>Delete</span>
                    </button>
                  </div>
                </div>

                <div className="whitespace-pre-wrap text-sm leading-relaxed text-slate-700 dark:text-slate-200">
                  {selected.message}
                </div>
              </div>
            ) : (
              <div className="rounded-2xl border border-dashed border-slate-300 dark:border-slate-800 p-10 text-center text-sm text-slate-500">
                Select a message to read its details.
              </div>
            )}
          </div>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Contact Message"
        message={`Delete message from "${deleteTarget?.name}" (${deleteTarget?.subject})?`}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
        busy={busy}
      />
    </AdminCard>
  )
}
