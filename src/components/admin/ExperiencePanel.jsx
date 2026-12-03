import { useCallback, useEffect, useState } from 'react'
import { Briefcase, Edit2, Loader2, Plus, Trash2 } from 'lucide-react'
import { api } from '../../services/api'
import {
  AdminCard,
  AdminModal,
  ConfirmDialog,
  EmptyState,
  Field,
  StatusBadge,
  ToggleSwitch,
  inputClass,
} from './AdminUI'

const EMPTY_EXP = {
  role: '',
  company: '',
  companyUrl: '',
  startDate: '',
  endDate: '',
  duration: '',
  type: 'Internship',
  location: '',
  current: false,
  description: '',
  focusAreasText: '',
  order: 0,
  published: true,
}

export default function ExperiencePanel({ onNotify, onSaved }) {
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const [form, setForm] = useState(EMPTY_EXP)
  const [saving, setSaving] = useState(false)
  const [deleteTarget, setDeleteTarget] = useState(null)

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const res = await api.get('/api/admin/experience')
      setItems(res.data || [])
    } catch (err) {
      onNotify(err.message, 'error')
    } finally {
      setLoading(false)
    }
  }, [onNotify])

  useEffect(() => {
    load()
  }, [load])

  const openCreate = () => {
    setEditing(null)
    setForm({ ...EMPTY_EXP, order: items.length })
    setModalOpen(true)
  }

  const openEdit = (item) => {
    setEditing(item)
    setForm({
      ...EMPTY_EXP,
      ...item,
      focusAreasText: (item.focusAreas || []).join('\n'),
    })
    setModalOpen(true)
  }

  const handleSave = async (e) => {
    e.preventDefault()
    setSaving(true)
    try {
      const payload = {
        role: form.role,
        company: form.company,
        companyUrl: form.companyUrl,
        startDate: form.startDate,
        endDate: form.endDate,
        duration: form.duration,
        type: form.type,
        location: form.location,
        current: form.current,
        description: form.description,
        focusAreas: form.focusAreasText
          .split('\n')
          .map((s) => s.trim())
          .filter(Boolean),
        order: Number(form.order) || 0,
        published: form.published,
      }
      if (editing) {
        await api.put(`/api/admin/experience/${editing._id}`, payload)
        onNotify('Experience updated!')
      } else {
        await api.post('/api/admin/experience', payload)
        onNotify('Experience added!')
      }
      setModalOpen(false)
      await load()
      onSaved?.()
    } catch (err) {
      onNotify(err.message, 'error')
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async () => {
    if (!deleteTarget) return
    setSaving(true)
    try {
      await api.delete(`/api/admin/experience/${deleteTarget._id}`)
      onNotify('Experience entry deleted!')
      setDeleteTarget(null)
      await load()
      onSaved?.()
    } catch (err) {
      onNotify(err.message, 'error')
    } finally {
      setSaving(false)
    }
  }

  return (
    <AdminCard
      title="Experience Timeline Management"
      description="Manage internships and work experience displayed on your timeline."
      action={
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-purple-600 to-blue-600 px-4 py-2 text-sm font-semibold text-white hover:opacity-95"
        >
          <Plus className="h-4 w-4" />
          Add Experience
        </button>
      }
    >
      {loading ? (
        <div className="flex justify-center py-12 text-slate-500">
          <Loader2 className="h-5 w-5 animate-spin mr-2" /> Loading experience...
        </div>
      ) : items.length === 0 ? (
        <EmptyState
          icon={Briefcase}
          title="No experience entries yet"
          description="Add your internship or work experience."
        />
      ) : (
        <div className="space-y-4">
          {items.map((item) => (
            <div
              key={item._id}
              className="rounded-2xl border border-slate-200 dark:border-slate-800 p-4 sm:p-5 flex flex-col sm:flex-row sm:items-start justify-between gap-4"
            >
              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                    {item.role} — {item.company}
                  </h3>
                  {item.current && (
                    <span className="rounded-full bg-emerald-500/15 px-2.5 py-0.5 font-mono text-[11px] text-emerald-500">
                      Current
                    </span>
                  )}
                  <StatusBadge published={item.published} />
                </div>
                <p className="font-mono text-xs text-cyan-600 dark:text-cyan-300">
                  {item.startDate}
                  {item.endDate ? ` – ${item.endDate}` : ''}
                  {item.duration ? ` • ${item.duration}` : ''}
                  {item.location ? ` • ${item.location}` : ''}
                </p>
                <p className="text-sm text-slate-600 dark:text-slate-300">{item.description}</p>
              </div>
              <div className="flex items-center gap-1 shrink-0">
                <button
                  type="button"
                  onClick={() => openEdit(item)}
                  aria-label={`Edit ${item.role}`}
                  className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-purple-500"
                >
                  <Edit2 className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setDeleteTarget(item)}
                  aria-label={`Delete ${item.role}`}
                  className="rounded-lg p-2 text-slate-500 hover:bg-rose-500/10 hover:text-rose-500"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <AdminModal
        open={modalOpen}
        title={editing ? 'Edit Experience' : 'Add Experience'}
        onClose={() => setModalOpen(false)}
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Field label="Role">
              <input
                type="text"
                required
                value={form.role}
                onChange={(e) => setForm({ ...form, role: e.target.value })}
                className={inputClass}
              />
            </Field>
            <Field label="Company">
              <input
                type="text"
                required
                value={form.company}
                onChange={(e) => setForm({ ...form, company: e.target.value })}
                className={inputClass}
              />
            </Field>
            <Field label="Company URL (optional)">
              <input
                type="url"
                value={form.companyUrl}
                onChange={(e) => setForm({ ...form, companyUrl: e.target.value })}
                className={inputClass}
              />
            </Field>
            <Field label="Location">
              <input
                type="text"
                value={form.location}
                onChange={(e) => setForm({ ...form, location: e.target.value })}
                className={inputClass}
              />
            </Field>
            <Field label="Start Date">
              <input
                type="text"
                required
                value={form.startDate}
                onChange={(e) => setForm({ ...form, startDate: e.target.value })}
                className={inputClass}
              />
            </Field>
            <Field label="End Date (optional)">
              <input
                type="text"
                value={form.endDate}
                onChange={(e) => setForm({ ...form, endDate: e.target.value })}
                className={inputClass}
              />
            </Field>
            <Field label="Duration (e.g. 6 Months)">
              <input
                type="text"
                value={form.duration}
                onChange={(e) => setForm({ ...form, duration: e.target.value })}
                className={inputClass}
              />
            </Field>
            <Field label="Type">
              <input
                type="text"
                value={form.type}
                onChange={(e) => setForm({ ...form, type: e.target.value })}
                className={inputClass}
              />
            </Field>
          </div>
          <Field label="Description">
            <textarea
              rows={3}
              required
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              className={inputClass}
            />
          </Field>
          <Field label="Focus Areas (one per line)">
            <textarea
              rows={3}
              value={form.focusAreasText}
              onChange={(e) => setForm({ ...form, focusAreasText: e.target.value })}
              className={inputClass}
            />
          </Field>
          <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
            <div className="flex flex-wrap items-center gap-4">
              <Field label="Order">
                <input
                  type="number"
                  value={form.order}
                  onChange={(e) => setForm({ ...form, order: Number(e.target.value) })}
                  className={`${inputClass} w-20`}
                />
              </Field>
              <div className="pt-5">
                <ToggleSwitch
                  checked={form.current}
                  onChange={(v) => setForm({ ...form, current: v })}
                  label="Current Position"
                />
              </div>
              <div className="pt-5">
                <ToggleSwitch
                  checked={form.published}
                  onChange={(v) => setForm({ ...form, published: v })}
                  label="Published"
                />
              </div>
            </div>
            <div className="flex gap-2.5">
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="rounded-xl border border-slate-300 dark:border-slate-700 px-4 py-2 text-sm"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="rounded-xl bg-gradient-to-r from-purple-600 to-blue-600 px-5 py-2 text-sm font-semibold text-white disabled:opacity-60"
              >
                {saving ? 'Saving...' : 'Save Experience'}
              </button>
            </div>
          </div>
        </form>
      </AdminModal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Experience Entry"
        message={`Are you sure you want to delete "${deleteTarget?.role} at ${deleteTarget?.company}"?`}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
        busy={saving}
      />
    </AdminCard>
  )
}
