import { useCallback, useEffect, useState } from 'react'
import { Edit2, GraduationCap, Loader2, Plus, Trash2 } from 'lucide-react'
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

const EMPTY_EDU = {
  degree: '',
  institution: '',
  location: '',
  period: '',
  score: '',
  description: '',
  order: 0,
  published: true,
}

export default function EducationPanel({ onNotify, onSaved }) {
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const [form, setForm] = useState(EMPTY_EDU)
  const [saving, setSaving] = useState(false)
  const [deleteTarget, setDeleteTarget] = useState(null)

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const res = await api.get('/api/admin/education')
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
    setForm({ ...EMPTY_EDU, order: items.length })
    setModalOpen(true)
  }

  const openEdit = (item) => {
    setEditing(item)
    setForm({ ...EMPTY_EDU, ...item })
    setModalOpen(true)
  }

  const handleSave = async (e) => {
    e.preventDefault()
    setSaving(true)
    try {
      if (editing) {
        await api.put(`/api/admin/education/${editing._id}`, form)
        onNotify('Education record updated!')
      } else {
        await api.post('/api/admin/education', form)
        onNotify('Education record added!')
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
      await api.delete(`/api/admin/education/${deleteTarget._id}`)
      onNotify('Education record deleted!')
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
      title="Education Management"
      description="Add, reorder, edit, or hide your academic qualifications."
      action={
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-purple-600 to-blue-600 px-4 py-2 text-sm font-semibold text-white hover:opacity-95"
        >
          <Plus className="h-4 w-4" />
          Add Education
        </button>
      }
    >
      {loading ? (
        <div className="flex justify-center py-12 text-slate-500">
          <Loader2 className="h-5 w-5 animate-spin mr-2" /> Loading education records...
        </div>
      ) : items.length === 0 ? (
        <EmptyState
          icon={GraduationCap}
          title="No education records yet"
          description="Add your degree, college, and academic qualifications."
        />
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 font-mono text-xs uppercase text-slate-500">
                <th className="py-3 pr-4">Order</th>
                <th className="py-3 pr-4">Degree / Level</th>
                <th className="py-3 pr-4">Institution</th>
                <th className="py-3 pr-4">Period &amp; Score</th>
                <th className="py-3 pr-4">Status</th>
                <th className="py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200/70 dark:divide-slate-800/80">
              {items.map((item) => (
                <tr key={item._id}>
                  <td className="py-3.5 pr-4 font-mono text-xs text-slate-500">{item.order}</td>
                  <td className="py-3.5 pr-4 font-medium text-slate-900 dark:text-white">
                    {item.degree}
                  </td>
                  <td className="py-3.5 pr-4 text-slate-600 dark:text-slate-300">
                    <div>{item.institution}</div>
                    {item.location && (
                      <div className="text-xs text-slate-400">{item.location}</div>
                    )}
                  </td>
                  <td className="py-3.5 pr-4 font-mono text-xs text-cyan-600 dark:text-cyan-300">
                    {item.period}
                    {item.score ? ` • ${item.score}` : ''}
                  </td>
                  <td className="py-3.5 pr-4">
                    <StatusBadge published={item.published} />
                  </td>
                  <td className="py-3.5 text-right whitespace-nowrap">
                    <button
                      type="button"
                      onClick={() => openEdit(item)}
                      aria-label={`Edit ${item.degree}`}
                      className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-purple-500"
                    >
                      <Edit2 className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(item)}
                      aria-label={`Delete ${item.degree}`}
                      className="rounded-lg p-2 text-slate-500 hover:bg-rose-500/10 hover:text-rose-500"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <AdminModal
        open={modalOpen}
        title={editing ? 'Edit Education Record' : 'Add Education Record'}
        onClose={() => setModalOpen(false)}
      >
        <form onSubmit={handleSave} className="space-y-4">
          <Field label="Degree / Qualification">
            <input
              type="text"
              required
              value={form.degree}
              onChange={(e) => setForm({ ...form, degree: e.target.value })}
              className={inputClass}
            />
          </Field>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Field label="Institution">
              <input
                type="text"
                required
                value={form.institution}
                onChange={(e) => setForm({ ...form, institution: e.target.value })}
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
            <Field label="Period (e.g. 2024–25)">
              <input
                type="text"
                required
                value={form.period}
                onChange={(e) => setForm({ ...form, period: e.target.value })}
                className={inputClass}
              />
            </Field>
            <Field label="Score / CGPA (e.g. CGPA: 7.50)">
              <input
                type="text"
                value={form.score}
                onChange={(e) => setForm({ ...form, score: e.target.value })}
                className={inputClass}
              />
            </Field>
          </div>
          <Field label="Description (optional)">
            <textarea
              rows={2}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              className={inputClass}
            />
          </Field>
          <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
            <div className="flex items-center gap-4">
              <Field label="Order">
                <input
                  type="number"
                  value={form.order}
                  onChange={(e) => setForm({ ...form, order: Number(e.target.value) })}
                  className={`${inputClass} w-24`}
                />
              </Field>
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
                {saving ? 'Saving...' : 'Save Record'}
              </button>
            </div>
          </div>
        </form>
      </AdminModal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Education Record"
        message={`Are you sure you want to delete "${deleteTarget?.degree}"?`}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
        busy={saving}
      />
    </AdminCard>
  )
}
