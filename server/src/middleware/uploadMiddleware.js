import fs from 'node:fs'
import path from 'node:path'
import crypto from 'node:crypto'
import multer from 'multer'

export const UPLOAD_ROOT = path.resolve(process.cwd(), 'uploads')
const IMAGES_DIR = path.join(UPLOAD_ROOT, 'images')
const RESUMES_DIR = path.join(UPLOAD_ROOT, 'resumes')

fs.mkdirSync(IMAGES_DIR, { recursive: true })
fs.mkdirSync(RESUMES_DIR, { recursive: true })

const IMAGE_MIME_TYPES = new Set([
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/webp',
])
const IMAGE_EXTENSIONS = new Set(['.jpg', '.jpeg', '.png', '.webp'])

const PDF_MIME_TYPES = new Set(['application/pdf'])
const PDF_EXTENSIONS = new Set(['.pdf'])

const sanitizeBaseName = (originalName) => {
  const base = path.basename(originalName, path.extname(originalName))
  return base.replace(/[^a-zA-Z0-9_-]/g, '-').slice(0, 40) || 'file'
}

const resolveUploadKind = (req) => {
  const kind = String(req.query?.type || req.body?.type || 'image').toLowerCase()
  return kind === 'resume' ? 'resume' : 'image'
}

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const kind = resolveUploadKind(req)
    cb(null, kind === 'resume' ? RESUMES_DIR : IMAGES_DIR)
  },
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase()
    const safeName = sanitizeBaseName(file.originalname)
    const unique = crypto.randomBytes(6).toString('hex')
    cb(null, `${Date.now()}-${unique}-${safeName}${ext}`)
  },
})

const fileFilter = (req, file, cb) => {
  const kind = resolveUploadKind(req)
  const ext = path.extname(file.originalname || '').toLowerCase()
  const mime = (file.mimetype || '').toLowerCase()

  if (kind === 'resume') {
    if (PDF_MIME_TYPES.has(mime) && PDF_EXTENSIONS.has(ext)) {
      return cb(null, true)
    }
    const err = new Error('Only valid PDF files (.pdf) are allowed for resume uploads.')
    err.statusCode = 400
    return cb(err)
  }

  if (IMAGE_MIME_TYPES.has(mime) && IMAGE_EXTENSIONS.has(ext)) {
    return cb(null, true)
  }

  const err = new Error('Only JPG, JPEG, PNG, or WEBP image files are allowed.')
  err.statusCode = 400
  return cb(err)
}

export const uploadSingleFile = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB max (images capped strictly at 5MB in handler)
    files: 1,
  },
}).single('file')
