import { useEffect, useState } from 'react'
import { Download, ExternalLink, Loader2, Save } from 'lucide-react'
import { api, resolveAssetUrl } from '../../services/api'
import { AdminCard, Field, FileUploadField, ToggleSwitch, inputClass } from './AdminUI'

export default function ResumePanel({ onNotify, onSaved }) {
  const [resume, setResume] = useState(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    let active = true
    api.get('/api/admin/profile')
      .then((res) => {
        if (!active) return
        setResume(
          res.data?.resume || {
            resumeUrl: '',
            fileName: 'Darshan_Tarsariya_Resume.pdf',
            showResumeButton: true,
          }
        )
      })
      .catch((err) => onNotify(err.message, 'error'))
      .finally(() => active && setLoading(false))
    return () => { active = false }
  }, [onNotify])

  if (loading || !resume) {
    return (
      <div className="flex items-center justify-center py-20 text-slate-500">
        <Loader2 className="h-6 w-6 animate-spin mr-2" /> Loading resume settings...
      </div>
    )
  }

  const handleSave = async (e) => {
    e.preventDefault()
    setSaving(true)
    try {
      await api.put('/api/admin/profile', { resume })
      onNotify('Resume configuration saved!')
      onSaved?.()
    } catch (err) {
      onNotify(err.message, 'error')
    } finally {
      setSaving(false)
    }
  }

  const resolvedPdf = resolveAssetUrl(resume.resumeUrl)

  return (
    <form onSubmit={handleSave} className="space-y-6">
      <AdminCard
        title="Resume PDF Management"
        description="Upload or replace your resume PDF, preview/download it, and control Resume button visibility on the navbar."
        action={
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-purple-600 to-blue-600 px-4 py-2 text-sm font-semibold text-white hover:opacity-95 disabled:opacity-60"
          >
            {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
            <span>{saving ? 'Saving...' : 'Save Resume Settings'}</span>
          </button>
        }
      >
        <div className="space-y-5">
          <ToggleSwitch
            checked={Boolean(resume.showResumeButton)}
            onChange={(val) => setResume((prev) => ({ ...prev, showResumeButton: val }))}
            label="Show Resume Button in Public Navbar & Command Palette"
          />

          <FileUploadField
            label="Upload / Replace Resume PDF"
            type="resume"
            value={resume.resumeUrl}
            onUploaded={(data) =>
              setResume((prev) => ({
                ...prev,
                resumeUrl: data.url,
                fileName: data.fileName || prev.fileName,
              }))
            }
            hint="Valid PDF (.pdf) up to 10MB. Click Save Resume Settings after uploading to publish."
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Field label="Resume URL / Path">
              <input
                type="text"
                value={resume.resumeUrl || ''}
                onChange={(e) => setResume((prev) => ({ ...prev, resumeUrl: e.target.value }))}
                className={inputClass}
              />
            </Field>
            <Field label="Download File Name">
              <input
                type="text"
                value={resume.fileName || ''}
                onChange={(e) => setResume((prev) => ({ ...prev, fileName: e.target.value }))}
                className={inputClass}
              />
            </Field>
          </div>

          {resolvedPdf && (
            <div className="space-y-3 pt-3 border-t border-slate-200 dark:border-slate-800">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <span className="text-xs font-mono uppercase tracking-wider text-slate-500">
                  Live PDF Preview
                </span>
                <div className="flex gap-2">
                  <a
                    href={resolvedPdf}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 dark:border-slate-700 px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 hover:border-cyan-500"
                  >
                    <ExternalLink className="h-3.5 w-3.5" /> Open Tab
                  </a>
                  <a
                    href={resolvedPdf}
                    download={resume.fileName || 'Resume.pdf'}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 dark:bg-slate-800 px-3 py-1.5 text-xs font-medium text-white hover:bg-purple-600"
                  >
                    <Download className="h-3.5 w-3.5" /> Download PDF
                  </a>
                </div>
              </div>
              <iframe
                src={resolvedPdf}
                title="Resume PDF Preview"
                className="h-96 w-full rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-950"
              />
            </div>
          )}
        </div>
      </AdminCard>
    </form>
  )
}
