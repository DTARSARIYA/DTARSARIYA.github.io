import { useEffect, useState } from 'react'
import { ArrowDown, ArrowUp, Loader2, Save } from 'lucide-react'
import { api } from '../../services/api'
import { AdminCard, Field, ToggleSwitch, inputClass } from './AdminUI'

const COLOR_PRESETS = [
  { name: 'Cyber Purple (Default)', primary: '#a855f7', secondary: '#3b82f6', accent: '#22d3ee' },
  { name: 'Emerald Matrix', primary: '#10b981', secondary: '#0ea5e9', accent: '#34d399' },
  { name: 'Electric Sunset', primary: '#f43f5e', secondary: '#8b5cf6', accent: '#f59e0b' },
  { name: 'Ocean Cobalt', primary: '#3b82f6', secondary: '#6366f1', accent: '#06b6d4' },
]

export default function SettingsPanel({ onNotify, onSaved }) {
  const [form, setForm] = useState(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    let active = true
    api.get('/api/admin/settings')
      .then((res) => {
        if (!active) return
        setForm(res.data)
      })
      .catch((err) => onNotify(err.message, 'error'))
      .finally(() => active && setLoading(false))
    return () => { active = false }
  }, [onNotify])

  if (loading || !form) {
    return (
      <div className="flex items-center justify-center py-20 text-slate-500">
        <Loader2 className="h-6 w-6 animate-spin mr-2" /> Loading website settings...
      </div>
    )
  }

  const moveSection = (index, direction) => {
    const target = index + direction
    if (target < 0 || target >= form.sections.length) return
    const next = [...form.sections]
    const [item] = next.splice(index, 1)
    next.splice(target, 0, item)
    setForm((prev) => ({
      ...prev,
      sections: next.map((s, idx) => ({ ...s, order: idx })),
    }))
  }

  const toggleSection = (index) => {
    setForm((prev) => ({
      ...prev,
      sections: prev.sections.map((s, idx) =>
        idx === index ? { ...s, visible: !s.visible } : s
      ),
    }))
  }

  const handleSave = async (e) => {
    e.preventDefault()
    setSaving(true)
    try {
      await api.put('/api/admin/settings', form)
      onNotify('Website settings saved & applied!')
      onSaved?.()
    } catch (err) {
      onNotify(err.message, 'error')
    } finally {
      setSaving(false)
    }
  }

  return (
    <form onSubmit={handleSave} className="space-y-6">
      <AdminCard
        title="Website Identity & Theme Customization"
        description="Customize site title, logo text, color palette, typography, border radius, spacing, and animations."
        action={
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-purple-600 to-blue-600 px-4 py-2 text-sm font-semibold text-white hover:opacity-95 disabled:opacity-60"
          >
            {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
            <span>{saving ? 'Saving...' : 'Save Settings'}</span>
          </button>
        }
      >
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <Field label="Website Title">
              <input
                type="text"
                value={form.siteTitle || ''}
                onChange={(e) => setForm({ ...form, siteTitle: e.target.value })}
                className={inputClass}
              />
            </Field>
            <Field label="Navbar Logo Text">
              <input
                type="text"
                maxLength={12}
                value={form.logoText || ''}
                onChange={(e) => setForm({ ...form, logoText: e.target.value })}
                className={inputClass}
              />
            </Field>
            <Field label="Default Theme">
              <select
                value={form.defaultTheme}
                onChange={(e) => setForm({ ...form, defaultTheme: e.target.value })}
                className={inputClass}
              >
                <option value="dark">Dark Mode</option>
                <option value="light">Light Mode</option>
              </select>
            </Field>

            <Field label="Display Font Family">
              <select
                value={form.fontFamily}
                onChange={(e) => setForm({ ...form, fontFamily: e.target.value })}
                className={inputClass}
              >
                <option value="Space Grotesk">Space Grotesk</option>
                <option value="Inter">Inter</option>
                <option value="Plus Jakarta Sans">Plus Jakarta Sans</option>
                <option value="JetBrains Mono">JetBrains Mono</option>
              </select>
            </Field>

            <Field label="Card Border Radius">
              <select
                value={form.borderRadius}
                onChange={(e) => setForm({ ...form, borderRadius: e.target.value })}
                className={inputClass}
              >
                <option value="sharp">Sharp (8px)</option>
                <option value="rounded">Rounded (24px)</option>
                <option value="pill">Extra Rounded (32px)</option>
              </select>
            </Field>

            <Field label="Section Vertical Spacing">
              <select
                value={form.sectionSpacing}
                onChange={(e) => setForm({ ...form, sectionSpacing: e.target.value })}
                className={inputClass}
              >
                <option value="compact">Compact</option>
                <option value="normal">Normal</option>
                <option value="relaxed">Relaxed</option>
              </select>
            </Field>
          </div>

          {/* Color Presets */}
          <div className="space-y-2.5">
            <span className="block text-xs font-mono uppercase tracking-wider text-slate-600 dark:text-slate-300">
              Color Palette Presets
            </span>
            <div className="flex flex-wrap gap-2.5">
              {COLOR_PRESETS.map((preset) => (
                <button
                  key={preset.name}
                  type="button"
                  onClick={() =>
                    setForm((prev) => ({
                      ...prev,
                      primaryColor: preset.primary,
                      secondaryColor: preset.secondary,
                      accentColor: preset.accent,
                    }))
                  }
                  className="inline-flex items-center gap-2 rounded-xl border border-slate-300 dark:border-slate-700 px-3 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 hover:border-purple-500"
                >
                  <span className="flex -space-x-1">
                    <span className="h-3.5 w-3.5 rounded-full" style={{ background: preset.primary }} />
                    <span className="h-3.5 w-3.5 rounded-full" style={{ background: preset.secondary }} />
                    <span className="h-3.5 w-3.5 rounded-full" style={{ background: preset.accent }} />
                  </span>
                  <span>{preset.name}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <Field label="Primary Accent">
              <div className="flex items-center gap-2">
                <input
                  type="color"
                  value={form.primaryColor}
                  onChange={(e) => setForm({ ...form, primaryColor: e.target.value })}
                  className="h-10 w-12 rounded-lg border border-slate-300 dark:border-slate-700 cursor-pointer"
                />
                <input
                  type="text"
                  value={form.primaryColor}
                  onChange={(e) => setForm({ ...form, primaryColor: e.target.value })}
                  className={inputClass}
                />
              </div>
            </Field>

            <Field label="Secondary Accent">
              <div className="flex items-center gap-2">
                <input
                  type="color"
                  value={form.secondaryColor}
                  onChange={(e) => setForm({ ...form, secondaryColor: e.target.value })}
                  className="h-10 w-12 rounded-lg border border-slate-300 dark:border-slate-700 cursor-pointer"
                />
                <input
                  type="text"
                  value={form.secondaryColor}
                  onChange={(e) => setForm({ ...form, secondaryColor: e.target.value })}
                  className={inputClass}
                />
              </div>
            </Field>

            <Field label="Highlight Cyan">
              <div className="flex items-center gap-2">
                <input
                  type="color"
                  value={form.accentColor}
                  onChange={(e) => setForm({ ...form, accentColor: e.target.value })}
                  className="h-10 w-12 rounded-lg border border-slate-300 dark:border-slate-700 cursor-pointer"
                />
                <input
                  type="text"
                  value={form.accentColor}
                  onChange={(e) => setForm({ ...form, accentColor: e.target.value })}
                  className={inputClass}
                />
              </div>
            </Field>
          </div>

          <ToggleSwitch
            checked={Boolean(form.animationsEnabled)}
            onChange={(val) => setForm({ ...form, animationsEnabled: val })}
            label="Enable Motion Animations & Background Particles"
          />
        </div>
      </AdminCard>

      <AdminCard
        title="Section Visibility & Ordering"
        description="Enable, disable, and reorder sections displayed on your public portfolio."
      >
        <div className="space-y-2.5">
          {(form.sections || []).map((sec, idx) => (
            <div
              key={sec.id}
              className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 dark:border-slate-800 px-4 py-3"
            >
              <div className="flex items-center gap-3">
                <span className="font-mono text-xs text-slate-400 w-5">{idx + 1}.</span>
                <span className="font-display font-semibold text-sm text-slate-900 dark:text-white">
                  {sec.label}
                </span>
                <span className="font-mono text-[11px] text-slate-400">#{sec.id}</span>
              </div>

              <div className="flex items-center gap-3">
                <ToggleSwitch
                  checked={sec.visible}
                  onChange={() => toggleSection(idx)}
                  label={sec.visible ? 'Visible' : 'Hidden'}
                />
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    disabled={idx === 0}
                    onClick={() => moveSection(idx, -1)}
                    aria-label={`Move ${sec.label} up`}
                    className="rounded-lg border border-slate-300 dark:border-slate-700 p-1.5 text-slate-600 dark:text-slate-300 disabled:opacity-35 hover:border-purple-500"
                  >
                    <ArrowUp className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    disabled={idx === form.sections.length - 1}
                    onClick={() => moveSection(idx, 1)}
                    aria-label={`Move ${sec.label} down`}
                    className="rounded-lg border border-slate-300 dark:border-slate-700 p-1.5 text-slate-600 dark:text-slate-300 disabled:opacity-35 hover:border-purple-500"
                  >
                    <ArrowDown className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </AdminCard>
    </form>
  )
}
