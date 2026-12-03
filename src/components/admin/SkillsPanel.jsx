import { useCallback, useEffect, useState } from 'react'
import { Edit2, Layers, Loader2, Plus, Trash2 } from 'lucide-react'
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

const STAGES = ['Beginner', 'Learning', 'Familiar', 'Practical Experience']
const CATEGORIES = ['Frontend', 'Backend', 'Database', 'Tools', 'Languages', 'Other']

const EMPTY_SKILL = {
  name: '',
  category: 'Frontend',
  stage: 'Learning',
  icon: 'Code',
  note: '',
  order: 0,
  published: true,
}

export default function SkillsPanel({ onNotify, onSaved }) {
  const [skills, setSkills] = useState([])
  const [loading, setLoading] = useState(true)
  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const [form, setForm] = useState(EMPTY_SKILL)
  const [saving, setSaving] = useState(false)
  const [deleteTarget, setDeleteTarget] = useState(null)

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const res = await api.get('/api/admin/skills')
      setSkills(res.data || [])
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
    setForm({ ...EMPTY_SKILL, order: skills.length })
    setModalOpen(true)
  }

  const openEdit = (item) => {
    setEditing(item)
    setForm({ ...EMPTY_SKILL, ...item })
    setModalOpen(true)
  }

  const handleSave = async (e) => {
    e.preventDefault()
    setSaving(true)
    try {
      if (editing) {
        await api.put(`/api/admin/skills/${editing._id}`, form)
        onNotify('Skill updated!')
      } else {
        await api.post('/api/admin/skills', form)
        onNotify('Skill added!')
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
      await api.delete(`/api/admin/skills/${deleteTarget._id}`)
      onNotify('Skill deleted!')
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
      title="Skills Management"
      description="Organize your skills by category, honest stage level, icon, and display order."
      action={
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-purple-600 to-blue-600 px-4 py-2 text-sm font-semibold text-white hover:opacity-95"
        >
          <Plus className="h-4 w-4" />
          Add Skill
        </button>
      }
    >
      {loading ? (
        <div className="flex justify-center py-12 text-slate-500">
          <Loader2 className="h-5 w-5 animate-spin mr-2" /> Loading skills...
        </div>
      ) : skills.length === 0 ? (
        <EmptyState
          icon={Layers}
          title="No skills found"
          description="Add your frontend, backend, database, and tooling skills."
        />
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 font-mono text-xs uppercase text-slate-500">
                <th className="py-3 pr-4">Order</th>
                <th className="py-3 pr-4">Skill</th>
                <th className="py-3 pr-4">Category</th>
                <th className="py-3 pr-4">Stage</th>
                <th className="py-3 pr-4">Status</th>
                <th className="py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200/70 dark:divide-slate-800/80">
              {skills.map((s) => (
                <tr key={s._id}>
                  <td className="py-3 pr-4 font-mono text-xs text-slate-500">{s.order}</td>
                  <td className="py-3 pr-4">
                    <div className="font-semibold text-slate-900 dark:text-white">{s.name}</div>
                    {s.note && (
                      <div className="text-xs text-slate-500 dark:text-slate-400 max-w-xs truncate">
                        {s.note}
                      </div>
                    )}
                  </td>
                  <td className="py-3 pr-4 font-mono text-xs text-purple-600 dark:text-purple-300">
                    {s.category}
                  </td>
                  <td className="py-3 pr-4 font-mono text-xs text-cyan-600 dark:text-cyan-300">
                    {s.stage}
                  </td>
                  <td className="py-3 pr-4">
                    <StatusBadge published={s.published} />
                  </td>
                  <td className="py-3 text-right whitespace-nowrap">
                    <button
                      type="button"
                      onClick={() => openEdit(s)}
                      aria-label={`Edit ${s.name}`}
                      className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-purple-500"
                    >
                      <Edit2 className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(s)}
                      aria-label={`Delete ${s.name}`}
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
        title={editing ? `Edit Skill: ${editing.name}` : 'Add Skill'}
        onClose={() => setModalOpen(false)}
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Field label="Skill Name">
              <input
                type="text"
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className={inputClass}
              />
            </Field>
            <Field label="Category">
              <select
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                className={inputClass}
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </Field>
            <Field label="Experience Stage">
              <select
                value={form.stage}
                onChange={(e) => setForm({ ...form, stage: e.target.value })}
                className={inputClass}
              >
                {STAGES.map((st) => (
                  <option key={st} value={st}>{st}</option>
                ))}
              </select>
            </Field>
            <Field label="Icon Name (Lucide)">
              <input
                type="text"
                value={form.icon}
                onChange={(e) => setForm({ ...form, icon: e.target.value })}
                placeholder="Code, Server, Database, Wrench"
                className={inputClass}
              />
            </Field>
          </div>
          <Field label="Short Note">
            <textarea
              rows={2}
              value={form.note}
              onChange={(e) => setForm({ ...form, note: e.target.value })}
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
                {saving ? 'Saving...' : 'Save Skill'}
              </button>
            </div>
          </div>
        </form>
      </AdminModal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Skill"
        message={`Are you sure you want to delete "${deleteTarget?.name}"?`}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
        busy={saving}
      />
    </AdminCard>
  )
}
