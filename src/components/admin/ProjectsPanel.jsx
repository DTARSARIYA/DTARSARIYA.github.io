import { useCallback, useEffect, useState } from 'react'
import { Edit2, ExternalLink, FolderGit2, Github, Loader2, Plus, Star, Trash2 } from 'lucide-react'
import { api, resolveAssetUrl } from '../../services/api'
import {
  AdminCard,
  AdminModal,
  ConfirmDialog,
  EmptyState,
  Field,
  FileUploadField,
  StatusBadge,
  ToggleSwitch,
  inputClass,
} from './AdminUI'

const EMPTY_PROJECT = {
  title: '',
  subtitle: '',
  category: 'Full Stack',
  filterTagsText: 'Full Stack',
  role: '',
  status: 'Completed',
  description: '',
  highlightsText: '',
  techStackText: '',
  screenshot: '',
  blueprintBadge: 'Project Architecture',
  blueprintLinesText: '',
  githubUrl: '',
  liveUrl: '',
  featured: false,
  published: true,
  order: 0,
}

export default function ProjectsPanel({ onNotify, onSaved }) {
  const [projects, setProjects] = useState([])
  const [loading, setLoading] = useState(true)
  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const [form, setForm] = useState(EMPTY_PROJECT)
  const [saving, setSaving] = useState(false)
  const [deleteTarget, setDeleteTarget] = useState(null)

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const res = await api.get('/api/admin/projects')
      setProjects(res.data || [])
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
    setForm({ ...EMPTY_PROJECT, order: projects.length })
    setModalOpen(true)
  }

  const openEdit = (p) => {
    setEditing(p)
    setForm({
      ...EMPTY_PROJECT,
      ...p,
      filterTagsText: (p.filterTags || []).join(', '),
      highlightsText: (p.highlights || []).join('\n'),
      techStackText: (p.techStack || []).join(', '),
      blueprintBadge: p.previewBlueprint?.badge || 'Project Architecture',
      blueprintLinesText: (p.previewBlueprint?.lines || []).join('\n'),
    })
    setModalOpen(true)
  }

  const handleSave = async (e) => {
    e.preventDefault()
    setSaving(true)
    try {
      const payload = {
        title: form.title,
        subtitle: form.subtitle,
        category: form.category,
        filterTags: form.filterTagsText
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
        role: form.role,
        status: form.status,
        description: form.description,
        highlights: form.highlightsText
          .split('\n')
          .map((s) => s.trim())
          .filter(Boolean),
        techStack: form.techStackText
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
        screenshot: form.screenshot,
        previewBlueprint: {
          badge: form.blueprintBadge,
          lines: form.blueprintLinesText
            .split('\n')
            .map((s) => s.trim())
            .filter(Boolean),
        },
        githubUrl: form.githubUrl,
        liveUrl: form.liveUrl,
        featured: form.featured,
        published: form.published,
        order: Number(form.order) || 0,
      }

      if (editing) {
        await api.put(`/api/admin/projects/${editing._id}`, payload)
        onNotify('Project updated successfully!')
      } else {
        await api.post('/api/admin/projects', payload)
        onNotify('Project created successfully!')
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
      await api.delete(`/api/admin/projects/${deleteTarget._id}`)
      onNotify('Project deleted!')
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
      title="Projects Management"
      description="Create, edit, upload screenshots, toggle featured/draft status, and order projects."
      action={
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-purple-600 to-blue-600 px-4 py-2 text-sm font-semibold text-white hover:opacity-95"
        >
          <Plus className="h-4 w-4" />
          Add Project
        </button>
      }
    >
      {loading ? (
        <div className="flex justify-center py-12 text-slate-500">
          <Loader2 className="h-5 w-5 animate-spin mr-2" /> Loading projects...
        </div>
      ) : projects.length === 0 ? (
        <EmptyState
          icon={FolderGit2}
          title="No projects found"
          description="Create your first portfolio project to showcase on the website."
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {projects.map((p) => (
            <div
              key={p._id}
              className="rounded-2xl border border-slate-200 dark:border-slate-800 p-4 flex flex-col justify-between gap-3"
            >
              <div className="flex items-start gap-3.5">
                {p.screenshot ? (
                  <img
                    src={resolveAssetUrl(p.screenshot)}
                    alt={p.title}
                    className="h-16 w-24 shrink-0 rounded-xl border border-slate-300 dark:border-slate-700 object-cover"
                  />
                ) : (
                  <div className="flex h-16 w-24 shrink-0 items-center justify-center rounded-xl border border-dashed border-slate-300 dark:border-slate-700 text-xs font-mono text-slate-400">
                    Blueprint
                  </div>
                )}

                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="font-display font-bold text-slate-900 dark:text-white truncate">
                      {p.title}
                    </h3>
                    {p.featured && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/15 px-2 py-0.5 text-[10px] font-mono text-amber-500">
                        <Star className="h-3 w-3" /> Featured
                      </span>
                    )}
                    <StatusBadge published={p.published} />
                  </div>
                  <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                    {p.subtitle}
                  </p>
                  <div className="mt-1.5 flex flex-wrap gap-1">
                    {(p.techStack || []).slice(0, 4).map((t) => (
                      <span
                        key={t}
                        className="rounded-md bg-slate-100 dark:bg-slate-800 px-2 py-0.5 font-mono text-[10px] text-slate-700 dark:text-slate-300"
                      >
                        {t}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between pt-2 border-t border-slate-200/70 dark:border-slate-800 text-xs">
                <div className="flex items-center gap-3 font-mono text-slate-500">
                  <span>Order: {p.order}</span>
                  {p.githubUrl && (
                    <a
                      href={p.githubUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 hover:text-purple-500"
                    >
                      <Github className="h-3.5 w-3.5" /> Repo
                    </a>
                  )}
                  {p.liveUrl && (
                    <a
                      href={p.liveUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 hover:text-cyan-400"
                    >
                      <ExternalLink className="h-3.5 w-3.5" /> Live
                    </a>
                  )}
                </div>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => openEdit(p)}
                    aria-label={`Edit ${p.title}`}
                    className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-purple-500"
                  >
                    <Edit2 className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleteTarget(p)}
                    aria-label={`Delete ${p.title}`}
                    className="rounded-lg p-2 text-slate-500 hover:bg-rose-500/10 hover:text-rose-500"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <AdminModal
        open={modalOpen}
        title={editing ? `Edit Project: ${editing.title}` : 'Create New Project'}
        onClose={() => setModalOpen(false)}
        maxWidth="max-w-3xl"
      >
        <form onSubmit={handleSave} className="space-y-4">
          <FileUploadField
            label="Project Screenshot"
            type="image"
            value={form.screenshot}
            onUploaded={(d) => setForm((prev) => ({ ...prev, screenshot: d.url }))}
            hint="Optional screenshot image (JPG, PNG, WEBP up to 5MB). Leave empty to show architecture blueprint."
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Field label="Title">
              <input
                type="text"
                required
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                className={inputClass}
              />
            </Field>
            <Field label="Subtitle">
              <input
                type="text"
                value={form.subtitle}
                onChange={(e) => setForm({ ...form, subtitle: e.target.value })}
                className={inputClass}
              />
            </Field>
            <Field label="Primary Category">
              <select
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                className={inputClass}
              >
                <option value="Full Stack">Full Stack</option>
                <option value="Backend">Backend</option>
                <option value="Frontend">Frontend</option>
              </select>
            </Field>
            <Field label="Filter Tags (comma separated)">
              <input
                type="text"
                value={form.filterTagsText}
                onChange={(e) => setForm({ ...form, filterTagsText: e.target.value })}
                className={inputClass}
              />
            </Field>
            <Field label="Your Role">
              <input
                type="text"
                value={form.role}
                onChange={(e) => setForm({ ...form, role: e.target.value })}
                className={inputClass}
              />
            </Field>
            <Field label="Status Label">
              <input
                type="text"
                value={form.status}
                onChange={(e) => setForm({ ...form, status: e.target.value })}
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

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Field label="Technologies (comma separated)">
              <input
                type="text"
                value={form.techStackText}
                onChange={(e) => setForm({ ...form, techStackText: e.target.value })}
                placeholder="React.js, Node.js, MongoDB"
                className={inputClass}
              />
            </Field>
            <Field label="Screenshot Path / URL">
              <input
                type="text"
                value={form.screenshot}
                onChange={(e) => setForm({ ...form, screenshot: e.target.value })}
                className={inputClass}
              />
            </Field>
            <Field label="GitHub URL">
              <input
                type="url"
                value={form.githubUrl}
                onChange={(e) => setForm({ ...form, githubUrl: e.target.value })}
                className={inputClass}
              />
            </Field>
            <Field label="Live Demo URL">
              <input
                type="url"
                value={form.liveUrl}
                onChange={(e) => setForm({ ...form, liveUrl: e.target.value })}
                className={inputClass}
              />
            </Field>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Field label="Key Highlights (one per line)">
              <textarea
                rows={3}
                value={form.highlightsText}
                onChange={(e) => setForm({ ...form, highlightsText: e.target.value })}
                className={inputClass}
              />
            </Field>
            <Field label="Blueprint Lines (shown if no screenshot)">
              <textarea
                rows={3}
                value={form.blueprintLinesText}
                onChange={(e) => setForm({ ...form, blueprintLinesText: e.target.value })}
                className={inputClass}
              />
            </Field>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 pt-2 border-t border-slate-200 dark:border-slate-800">
            <div className="flex flex-wrap items-center gap-5">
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
                  checked={form.featured}
                  onChange={(v) => setForm({ ...form, featured: v })}
                  label="Featured"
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
                {saving ? 'Saving...' : 'Save Project'}
              </button>
            </div>
          </div>
        </form>
      </AdminModal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Project"
        message={`Are you sure you want to delete "${deleteTarget?.title}"?`}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
        busy={saving}
      />
    </AdminCard>
  )
}
