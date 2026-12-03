import { useEffect, useState } from 'react'
import { Loader2, Plus, Save, Trash2 } from 'lucide-react'
import { api } from '../../services/api'
import { AdminCard, Field, inputClass } from './AdminUI'

export default function SocialsPanel({ onNotify, onSaved }) {
  const [socials, setSocials] = useState(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    let active = true
    api.get('/api/admin/profile')
      .then((res) => {
        if (!active) return
        setSocials(res.data?.socials || {})
      })
      .catch((err) => onNotify(err.message, 'error'))
      .finally(() => active && setLoading(false))
    return () => { active = false }
  }, [onNotify])

  if (loading || !socials) {
    return (
      <div className="flex items-center justify-center py-20 text-slate-500">
        <Loader2 className="h-6 w-6 animate-spin mr-2" /> Loading social links...
      </div>
    )
  }

  const updateField = (key, val) => setSocials((prev) => ({ ...prev, [key]: val }))

  const addOtherLink = () => {
    setSocials((prev) => ({
      ...prev,
      otherLinks: [...(prev.otherLinks || []), { label: '', url: '' }],
    }))
  }

  const updateOtherLink = (index, key, val) => {
    setSocials((prev) => {
      const next = [...(prev.otherLinks || [])]
      next[index] = { ...next[index], [key]: val }
      return { ...prev, otherLinks: next }
    })
  }

  const removeOtherLink = (index) => {
    setSocials((prev) => ({
      ...prev,
      otherLinks: (prev.otherLinks || []).filter((_, i) => i !== index),
    }))
  }

  const handleSave = async (e) => {
    e.preventDefault()
    setSaving(true)
    try {
      await api.put('/api/admin/profile', { socials })
      onNotify('Social links & contact details updated!')
      onSaved?.()
    } catch (err) {
      onNotify(err.message, 'error')
    } finally {
      setSaving(false)
    }
  }

  return (
    <form onSubmit={handleSave}>
      <AdminCard
        title="Social Links & Contact Info"
        description="Configure your GitHub username (used by live GitHub stats), LinkedIn, email, phone, and additional links."
        action={
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-purple-600 to-blue-600 px-4 py-2 text-sm font-semibold text-white hover:opacity-95 disabled:opacity-60"
          >
            {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
            <span>{saving ? 'Saving...' : 'Save Links'}</span>
          </button>
        }
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Field label="GitHub Username" hint="Used to fetch live repositories on the portfolio">
            <input
              type="text"
              value={socials.githubUsername || ''}
              onChange={(e) => updateField('githubUsername', e.target.value)}
              className={inputClass}
            />
          </Field>
          <Field label="GitHub Profile URL">
            <input
              type="url"
              value={socials.githubUrl || ''}
              onChange={(e) => updateField('githubUrl', e.target.value)}
              className={inputClass}
            />
          </Field>
          <Field label="LinkedIn URL">
            <input
              type="url"
              value={socials.linkedinUrl || ''}
              onChange={(e) => updateField('linkedinUrl', e.target.value)}
              className={inputClass}
            />
          </Field>
          <Field label="Public Email">
            <input
              type="email"
              value={socials.email || ''}
              onChange={(e) => updateField('email', e.target.value)}
              className={inputClass}
            />
          </Field>
          <Field label="Mobile / Phone">
            <input
              type="text"
              value={socials.phone || ''}
              onChange={(e) => updateField('phone', e.target.value)}
              className={inputClass}
            />
          </Field>
          <Field label="Personal Website URL">
            <input
              type="url"
              value={socials.websiteUrl || ''}
              onChange={(e) => updateField('websiteUrl', e.target.value)}
              className={inputClass}
            />
          </Field>
          <Field label="Twitter / X URL">
            <input
              type="url"
              value={socials.twitterUrl || ''}
              onChange={(e) => updateField('twitterUrl', e.target.value)}
              className={inputClass}
            />
          </Field>
        </div>

        <div className="mt-6 pt-5 border-t border-slate-200 dark:border-slate-800 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-mono uppercase tracking-wider text-slate-600 dark:text-slate-300">
              Other Social Profiles
            </span>
            <button
              type="button"
              onClick={addOtherLink}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 dark:border-slate-700 px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 hover:border-purple-500"
            >
              <Plus className="h-3.5 w-3.5" />
              Add Link
            </button>
          </div>

          {(socials.otherLinks || []).map((link, idx) => (
            <div key={idx} className="flex flex-col sm:flex-row gap-2.5">
              <input
                type="text"
                placeholder="Label (e.g. LeetCode)"
                value={link.label}
                onChange={(e) => updateOtherLink(idx, 'label', e.target.value)}
                className={`${inputClass} sm:w-44`}
              />
              <input
                type="url"
                placeholder="https://..."
                value={link.url}
                onChange={(e) => updateOtherLink(idx, 'url', e.target.value)}
                className={inputClass}
              />
              <button
                type="button"
                onClick={() => removeOtherLink(idx)}
                aria-label="Remove link"
                className="rounded-xl border border-rose-500/30 p-2.5 text-rose-500 hover:bg-rose-500/10 self-start"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          ))}
        </div>
      </AdminCard>
    </form>
  )
}
