import { useEffect, useState } from 'react'
import { Loader2, Save } from 'lucide-react'
import { api } from '../../services/api'
import { AdminCard, Field, FileUploadField, ToggleSwitch, inputClass } from './AdminUI'

export default function ProfilePanel({ onNotify, onSaved }) {
  const [form, setForm] = useState(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    let active = true
    api.get('/api/admin/profile')
      .then((res) => {
        if (!active) return
        const p = res.data
        setForm({
          ...p,
          animatedRolesText: (p.animatedRoles || []).join('\n'),
          interestsText: (p.interests || []).join(', '),
          spokenLanguagesText: (p.spokenLanguages || []).join(', '),
        })
      })
      .catch((err) => onNotify(err.message, 'error'))
      .finally(() => active && setLoading(false))
    return () => { active = false }
  }, [onNotify])

  if (loading || !form) {
    return (
      <div className="flex items-center justify-center py-20 text-slate-500">
        <Loader2 className="h-6 w-6 animate-spin mr-2" /> Loading profile...
      </div>
    )
  }

  const handleSave = async (e) => {
    e.preventDefault()
    setSaving(true)
    try {
      const payload = {
        brandLogo: form.brandLogo,
        name: form.name,
        shortName: form.shortName,
        profileImage: form.profileImage,
        title: form.title,
        animatedRoles: form.animatedRolesText
          .split('\n')
          .map((s) => s.trim())
          .filter(Boolean),
        location: form.location,
        heroIntro: form.heroIntro,
        aboutMe: form.aboutMe,
        careerGoals: form.careerGoals,
        availability: form.availability,
        interests: form.interestsText
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
        spokenLanguages: form.spokenLanguagesText
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
      }
      await api.put('/api/admin/profile', payload)
      onNotify('Profile saved successfully!')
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
        title="Identity & Profile Photo"
        description="Manage your public identity, hero title, rotating roles, and profile image."
        action={
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-purple-600 to-blue-600 px-4 py-2 text-sm font-semibold text-white hover:opacity-95 disabled:opacity-60"
          >
            {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
            <span>{saving ? 'Saving...' : 'Save Profile'}</span>
          </button>
        }
      >
        <div className="space-y-5">
          <FileUploadField
            label="Profile Image"
            type="image"
            value={form.profileImage}
            onUploaded={(data) => setForm((prev) => ({ ...prev, profileImage: data.url }))}
            hint="JPG, PNG, or WEBP up to 5MB. Current image URL can also be edited below."
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <Field label="Full Name">
              <input
                type="text"
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className={inputClass}
              />
            </Field>

            <Field label="Short Name">
              <input
                type="text"
                required
                value={form.shortName}
                onChange={(e) => setForm({ ...form, shortName: e.target.value })}
                className={inputClass}
              />
            </Field>

            <Field label="Brand Logo Text">
              <input
                type="text"
                maxLength={12}
                value={form.brandLogo}
                onChange={(e) => setForm({ ...form, brandLogo: e.target.value })}
                className={inputClass}
              />
            </Field>

            <Field label="Professional Title">
              <input
                type="text"
                required
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                className={inputClass}
              />
            </Field>

            <Field label="Location">
              <input
                type="text"
                required
                value={form.location}
                onChange={(e) => setForm({ ...form, location: e.target.value })}
                className={inputClass}
              />
            </Field>

            <Field label="Profile Image Path / URL">
              <input
                type="text"
                value={form.profileImage || ''}
                onChange={(e) => setForm({ ...form, profileImage: e.target.value })}
                className={inputClass}
              />
            </Field>
          </div>

          <div className="rounded-xl border border-slate-200 dark:border-slate-800 p-4 space-y-3">
            <ToggleSwitch
              checked={Boolean(form.availability?.active)}
              onChange={(val) =>
                setForm({
                  ...form,
                  availability: { ...form.availability, active: val },
                })
              }
              label="Show Availability Status Badge in Hero"
            />
            <Field label="Availability Status Label">
              <input
                type="text"
                value={form.availability?.label || ''}
                onChange={(e) =>
                  setForm({
                    ...form,
                    availability: { ...form.availability, label: e.target.value },
                  })
                }
                className={inputClass}
              />
            </Field>
          </div>
        </div>
      </AdminCard>

      <AdminCard title="Biography, Roles & Interests" description="Displayed in Hero and About sections.">
        <div className="space-y-4">
          <Field label="Hero Introduction">
            <textarea
              rows={2}
              required
              value={form.heroIntro}
              onChange={(e) => setForm({ ...form, heroIntro: e.target.value })}
              className={inputClass}
            />
          </Field>

          <Field label="About Me">
            <textarea
              rows={3}
              required
              value={form.aboutMe}
              onChange={(e) => setForm({ ...form, aboutMe: e.target.value })}
              className={inputClass}
            />
          </Field>

          <Field label="Career Goals">
            <textarea
              rows={2}
              value={form.careerGoals || ''}
              onChange={(e) => setForm({ ...form, careerGoals: e.target.value })}
              className={inputClass}
            />
          </Field>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Field label="Animated Roles (one per line)">
              <textarea
                rows={4}
                value={form.animatedRolesText}
                onChange={(e) => setForm({ ...form, animatedRolesText: e.target.value })}
                className={inputClass}
              />
            </Field>

            <div className="space-y-4">
              <Field label="Interests (comma separated)">
                <textarea
                  rows={2}
                  value={form.interestsText}
                  onChange={(e) => setForm({ ...form, interestsText: e.target.value })}
                  className={inputClass}
                />
              </Field>
              <Field label="Spoken Languages (comma separated)">
                <input
                  type="text"
                  value={form.spokenLanguagesText}
                  onChange={(e) => setForm({ ...form, spokenLanguagesText: e.target.value })}
                  className={inputClass}
                />
              </Field>
            </div>
          </div>
        </div>
      </AdminCard>
    </form>
  )
}
