import fs from 'node:fs/promises'
import Profile from '../models/Profile.js'
import Education from '../models/Education.js'
import Project from '../models/Project.js'
import Skill, { SKILL_STAGES } from '../models/Skill.js'
import Experience from '../models/Experience.js'
import ContactMessage from '../models/ContactMessage.js'
import SiteSettings from '../models/SiteSettings.js'
import {
  isValidEmail,
  isValidHexColor,
  isValidObjectId,
  sanitizeSafeUrl,
  sanitizeStringArray,
  sanitizeText,
} from '../utils/validators.js'

const badRequest = (message) => {
  const err = new Error(message)
  err.statusCode = 400
  return err
}

const stageToLevel = (stage) => {
  const idx = SKILL_STAGES.indexOf(stage)
  return idx >= 0 ? idx + 1 : 2
}

const verifyFileMagicBytes = async (filePath, kind) => {
  const handle = await fs.open(filePath, 'r')
  try {
    const buffer = Buffer.alloc(12)
    const { bytesRead } = await handle.read(buffer, 0, 12, 0)
    if (bytesRead < 4) return false

    if (kind === 'resume') {
      return buffer.subarray(0, 5).toString('ascii') === '%PDF-'
    }

    const isJpeg = buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff
    const isPng =
      buffer[0] === 0x89 && buffer[1] === 0x50 && buffer[2] === 0x4e && buffer[3] === 0x47
    const isWebp =
      bytesRead >= 12 &&
      buffer.subarray(0, 4).toString('ascii') === 'RIFF' &&
      buffer.subarray(8, 12).toString('ascii') === 'WEBP'
    return isJpeg || isPng || isWebp
  } finally {
    await handle.close()
  }
}

// ---------- Dashboard Overview ----------

export const getDashboardStats = async (req, res, next) => {
  try {
    const [
      totalProjects,
      publishedProjects,
      totalSkills,
      publishedSkills,
      totalExperience,
      totalEducation,
      totalMessages,
      unreadMessages,
      recentMessages,
      profile,
      settings,
    ] = await Promise.all([
      Project.countDocuments(),
      Project.countDocuments({ published: true }),
      Skill.countDocuments(),
      Skill.countDocuments({ published: true }),
      Experience.countDocuments(),
      Education.countDocuments(),
      ContactMessage.countDocuments(),
      ContactMessage.countDocuments({ read: false }),
      ContactMessage.find().sort({ createdAt: -1 }).limit(5).lean(),
      Profile.findOne({ singletonKey: 'primary' }).lean(),
      SiteSettings.findOne({ singletonKey: 'primary' }).lean(),
    ])

    return res.status(200).json({
      success: true,
      data: {
        counts: {
          totalProjects,
          publishedProjects,
          draftProjects: totalProjects - publishedProjects,
          totalSkills,
          publishedSkills,
          totalExperience,
          totalEducation,
          totalMessages,
          unreadMessages,
        },
        recentMessages,
        profileSummary: profile
          ? {
              name: profile.name,
              title: profile.title,
              availability: profile.availability,
              resumeVisible: profile.resume?.showResumeButton ?? true,
              hasResumeUrl: Boolean(profile.resume?.resumeUrl),
            }
          : null,
        settingsSummary: settings
          ? {
              defaultTheme: settings.defaultTheme,
              visibleSections: (settings.sections || []).filter((s) => s.visible).length,
              totalSections: (settings.sections || []).length,
            }
          : null,
      },
    })
  } catch (error) {
    next(error)
  }
}

// ---------- Profile Management ----------

export const getAdminProfile = async (req, res, next) => {
  try {
    let profile = await Profile.findOne({ singletonKey: 'primary' }).lean()
    if (!profile) {
      profile = await Profile.create({
        singletonKey: 'primary',
        name: 'Darshan Tarsariya',
        shortName: 'Darshan',
        title: 'Aspiring Full Stack Web Developer',
        location: 'Surat, Gujarat, India',
        heroIntro: 'Building modern web applications.',
        aboutMe: 'Aspiring full stack web developer.',
      })
    }
    return res.status(200).json({ success: true, data: profile })
  } catch (error) {
    next(error)
  }
}

export const updateAdminProfile = async (req, res, next) => {
  try {
    const body = req.body || {}
    const existing = await Profile.findOne({ singletonKey: 'primary' })
    if (!existing) {
      return res.status(404).json({ success: false, message: 'Profile record not found.' })
    }

    const email = body.socials?.email !== undefined
      ? sanitizeText(body.socials.email, 120).toLowerCase()
      : existing.socials.email

    if (email && !isValidEmail(email)) {
      throw badRequest('Invalid contact email format.')
    }

    const otherLinks = Array.isArray(body.socials?.otherLinks)
      ? body.socials.otherLinks
          .map((item) => ({
            label: sanitizeText(item?.label, 40),
            url: sanitizeSafeUrl(item?.url, 'Social Link URL'),
          }))
          .filter((item) => item.label && item.url)
      : existing.socials.otherLinks

    const updatedFields = {
      brandLogo: sanitizeText(body.brandLogo ?? existing.brandLogo, 12) || 'DT.',
      name: sanitizeText(body.name ?? existing.name, 100),
      shortName: sanitizeText(body.shortName ?? existing.shortName, 50),
      profileImage:
        body.profileImage !== undefined
          ? sanitizeSafeUrl(body.profileImage, 'Profile image URL')
          : existing.profileImage,
      title: sanitizeText(body.title ?? existing.title, 120),
      animatedRoles:
        body.animatedRoles !== undefined
          ? sanitizeStringArray(body.animatedRoles, 80, 12)
          : existing.animatedRoles,
      location: sanitizeText(body.location ?? existing.location, 120),
      heroIntro: sanitizeText(body.heroIntro ?? existing.heroIntro, 600),
      aboutMe: sanitizeText(body.aboutMe ?? existing.aboutMe, 1500),
      careerGoals:
        body.careerGoals !== undefined
          ? sanitizeText(body.careerGoals, 800)
          : existing.careerGoals,
      availability: {
        active:
          body.availability?.active !== undefined
            ? Boolean(body.availability.active)
            : existing.availability?.active ?? true,
        label:
          body.availability?.label !== undefined
            ? sanitizeText(body.availability.label, 140)
            : existing.availability?.label ?? '',
      },
      interests:
        body.interests !== undefined
          ? sanitizeStringArray(body.interests, 60, 25)
          : existing.interests,
      spokenLanguages:
        body.spokenLanguages !== undefined
          ? sanitizeStringArray(body.spokenLanguages, 40, 15)
          : existing.spokenLanguages,
      socials: {
        githubUsername:
          body.socials?.githubUsername !== undefined
            ? sanitizeText(body.socials.githubUsername, 60)
            : existing.socials.githubUsername,
        githubUrl:
          body.socials?.githubUrl !== undefined
            ? sanitizeSafeUrl(body.socials.githubUrl, 'GitHub URL')
            : existing.socials.githubUrl,
        linkedinUrl:
          body.socials?.linkedinUrl !== undefined
            ? sanitizeSafeUrl(body.socials.linkedinUrl, 'LinkedIn URL')
            : existing.socials.linkedinUrl,
        email,
        phone:
          body.socials?.phone !== undefined
            ? sanitizeText(body.socials.phone, 30)
            : existing.socials.phone,
        websiteUrl:
          body.socials?.websiteUrl !== undefined
            ? sanitizeSafeUrl(body.socials.websiteUrl, 'Website URL')
            : existing.socials.websiteUrl,
        twitterUrl:
          body.socials?.twitterUrl !== undefined
            ? sanitizeSafeUrl(body.socials.twitterUrl, 'Twitter URL')
            : existing.socials.twitterUrl,
        otherLinks,
      },
      resume: {
        resumeUrl:
          body.resume?.resumeUrl !== undefined
            ? sanitizeSafeUrl(body.resume.resumeUrl, 'Resume URL')
            : existing.resume?.resumeUrl ?? '',
        fileName:
          body.resume?.fileName !== undefined
            ? sanitizeText(body.resume.fileName, 140)
            : existing.resume?.fileName ?? 'Darshan_Tarsariya_Resume.pdf',
        showResumeButton:
          body.resume?.showResumeButton !== undefined
            ? Boolean(body.resume.showResumeButton)
            : existing.resume?.showResumeButton ?? true,
      },
    }

    if (!updatedFields.name || !updatedFields.shortName || !updatedFields.title) {
      throw badRequest('Name, short name, and professional title are required.')
    }

    const updated = await Profile.findOneAndUpdate(
      { singletonKey: 'primary' },
      { $set: updatedFields },
      { new: true, runValidators: true }
    ).lean()

    return res.status(200).json({
      success: true,
      message: 'Profile updated successfully',
      data: updated,
    })
  } catch (error) {
    next(error)
  }
}

// ---------- Normalizers for CRUD Collections ----------

const normalizeEducation = (body) => {
  const degree = sanitizeText(body.degree, 140)
  const institution = sanitizeText(body.institution, 180)
  const period = sanitizeText(body.period, 60)
  if (!degree || !institution || !period) {
    throw badRequest('Degree, institution, and period are required.')
  }
  return {
    degree,
    institution,
    location: sanitizeText(body.location, 120),
    period,
    score: sanitizeText(body.score, 60),
    description: sanitizeText(body.description, 500),
    order: Number.isFinite(Number(body.order)) ? Number(body.order) : 0,
    published: body.published !== undefined ? Boolean(body.published) : true,
  }
}

const normalizeProject = (body) => {
  const title = sanitizeText(body.title, 120)
  const description = sanitizeText(body.description, 2000)
  if (!title || !description) {
    throw badRequest('Project title and description are required.')
  }
  const category = sanitizeText(body.category, 50) || 'Full Stack'
  const filterTags = sanitizeStringArray(body.filterTags, 40, 10)
  if (!filterTags.includes(category)) {
    filterTags.unshift(category)
  }

  return {
    title,
    subtitle: sanitizeText(body.subtitle, 180),
    category,
    filterTags,
    role: sanitizeText(body.role, 100),
    status: sanitizeText(body.status, 80) || 'Completed',
    description,
    highlights: sanitizeStringArray(body.highlights, 260, 15),
    techStack: sanitizeStringArray(body.techStack, 50, 20),
    screenshot: sanitizeSafeUrl(body.screenshot, 'Project image URL'),
    previewBlueprint: {
      badge: sanitizeText(body.previewBlueprint?.badge, 80) || 'Project Preview',
      lines: sanitizeStringArray(body.previewBlueprint?.lines, 140, 6),
    },
    githubUrl: sanitizeSafeUrl(body.githubUrl, 'GitHub URL'),
    liveUrl: sanitizeSafeUrl(body.liveUrl, 'Live URL'),
    featured: Boolean(body.featured),
    published: body.published !== undefined ? Boolean(body.published) : true,
    order: Number.isFinite(Number(body.order)) ? Number(body.order) : 0,
  }
}

const normalizeSkill = (body) => {
  const name = sanitizeText(body.name, 80)
  const category = sanitizeText(body.category, 50)
  if (!name || !category) {
    throw badRequest('Skill name and category are required.')
  }
  const stage = SKILL_STAGES.includes(body.stage) ? body.stage : 'Learning'
  return {
    name,
    category,
    stage,
    stageLevel: stageToLevel(stage),
    icon: sanitizeText(body.icon, 50),
    note: sanitizeText(body.note, 300),
    order: Number.isFinite(Number(body.order)) ? Number(body.order) : 0,
    published: body.published !== undefined ? Boolean(body.published) : true,
  }
}

const normalizeExperience = (body) => {
  const role = sanitizeText(body.role, 120)
  const company = sanitizeText(body.company, 120)
  const startDate = sanitizeText(body.startDate, 60)
  const description = sanitizeText(body.description, 1200)
  if (!role || !company || !startDate || !description) {
    throw badRequest('Role, company, start date, and description are required.')
  }
  return {
    role,
    company,
    companyUrl: sanitizeSafeUrl(body.companyUrl, 'Company URL'),
    startDate,
    endDate: sanitizeText(body.endDate, 60),
    duration: sanitizeText(body.duration, 60),
    type: sanitizeText(body.type, 60) || 'Internship',
    location: sanitizeText(body.location, 120),
    current: Boolean(body.current),
    description,
    focusAreas: sanitizeStringArray(body.focusAreas, 200, 15),
    order: Number.isFinite(Number(body.order)) ? Number(body.order) : 0,
    published: body.published !== undefined ? Boolean(body.published) : true,
  }
}

// ---------- Shared CRUD Handler Factory ----------

const createCrudHandlers = (Model, { sort, normalize, entityLabel }) => ({
  list: async (req, res, next) => {
    try {
      const items = await Model.find().sort(sort).lean()
      return res.status(200).json({ success: true, data: items })
    } catch (error) {
      next(error)
    }
  },
  create: async (req, res, next) => {
    try {
      const payload = normalize(req.body || {})
      const created = await Model.create(payload)
      return res.status(201).json({
        success: true,
        message: `${entityLabel} created successfully`,
        data: created,
      })
    } catch (error) {
      next(error)
    }
  },
  update: async (req, res, next) => {
    try {
      const { id } = req.params
      if (!isValidObjectId(id)) {
        return res.status(400).json({ success: false, message: `Invalid ${entityLabel} ID.` })
      }
      const payload = normalize(req.body || {})
      const updated = await Model.findByIdAndUpdate(id, { $set: payload }, {
        new: true,
        runValidators: true,
      }).lean()

      if (!updated) {
        return res.status(404).json({ success: false, message: `${entityLabel} not found.` })
      }
      return res.status(200).json({
        success: true,
        message: `${entityLabel} updated successfully`,
        data: updated,
      })
    } catch (error) {
      next(error)
    }
  },
  remove: async (req, res, next) => {
    try {
      const { id } = req.params
      if (!isValidObjectId(id)) {
        return res.status(400).json({ success: false, message: `Invalid ${entityLabel} ID.` })
      }
      const deleted = await Model.findByIdAndDelete(id).lean()
      if (!deleted) {
        return res.status(404).json({ success: false, message: `${entityLabel} not found.` })
      }
      return res.status(200).json({
        success: true,
        message: `${entityLabel} deleted successfully`,
      })
    } catch (error) {
      next(error)
    }
  },
})

export const educationHandlers = createCrudHandlers(Education, {
  sort: { order: 1, createdAt: 1 },
  normalize: normalizeEducation,
  entityLabel: 'Education record',
})

export const projectHandlers = createCrudHandlers(Project, {
  sort: { order: 1, featured: -1, createdAt: -1 },
  normalize: normalizeProject,
  entityLabel: 'Project',
})

export const skillHandlers = createCrudHandlers(Skill, {
  sort: { order: 1, createdAt: 1 },
  normalize: normalizeSkill,
  entityLabel: 'Skill',
})

export const experienceHandlers = createCrudHandlers(Experience, {
  sort: { order: 1, createdAt: -1 },
  normalize: normalizeExperience,
  entityLabel: 'Experience entry',
})

// ---------- Contact Messages Management ----------

export const listMessages = async (req, res, next) => {
  try {
    const messages = await ContactMessage.find().sort({ createdAt: -1 }).lean()
    return res.status(200).json({ success: true, data: messages })
  } catch (error) {
    next(error)
  }
}

export const toggleMessageRead = async (req, res, next) => {
  try {
    const { id } = req.params
    if (!isValidObjectId(id)) {
      return res.status(400).json({ success: false, message: 'Invalid message ID.' })
    }
    const existing = await ContactMessage.findById(id)
    if (!existing) {
      return res.status(404).json({ success: false, message: 'Message not found.' })
    }
    existing.read =
      req.body?.read !== undefined ? Boolean(req.body.read) : !existing.read
    await existing.save()
    return res.status(200).json({
      success: true,
      message: `Message marked as ${existing.read ? 'read' : 'unread'}`,
      data: existing,
    })
  } catch (error) {
    next(error)
  }
}

export const deleteMessage = async (req, res, next) => {
  try {
    const { id } = req.params
    if (!isValidObjectId(id)) {
      return res.status(400).json({ success: false, message: 'Invalid message ID.' })
    }
    const deleted = await ContactMessage.findByIdAndDelete(id).lean()
    if (!deleted) {
      return res.status(404).json({ success: false, message: 'Message not found.' })
    }
    return res.status(200).json({ success: true, message: 'Message deleted successfully' })
  } catch (error) {
    next(error)
  }
}

// ---------- Site Settings Management ----------

const ALLOWED_FONTS = ['Space Grotesk', 'Inter', 'Plus Jakarta Sans', 'JetBrains Mono']
const ALLOWED_RADII = ['sharp', 'rounded', 'pill']
const ALLOWED_SPACING = ['compact', 'normal', 'relaxed']
const ALLOWED_SECTIONS = new Set(['home', 'about', 'skills', 'projects', 'experience', 'github', 'contact'])

export const getAdminSettings = async (req, res, next) => {
  try {
    let settings = await SiteSettings.findOne({ singletonKey: 'primary' }).lean()
    if (!settings) {
      settings = await SiteSettings.create({ singletonKey: 'primary' })
    }
    return res.status(200).json({ success: true, data: settings })
  } catch (error) {
    next(error)
  }
}

export const updateAdminSettings = async (req, res, next) => {
  try {
    const body = req.body || {}
    const existing = await SiteSettings.findOne({ singletonKey: 'primary' })
    if (!existing) {
      return res.status(404).json({ success: false, message: 'Site settings not found.' })
    }

    const primaryColor = body.primaryColor ?? existing.primaryColor
    const secondaryColor = body.secondaryColor ?? existing.secondaryColor
    const accentColor = body.accentColor ?? existing.accentColor

    if (
      !isValidHexColor(primaryColor) ||
      !isValidHexColor(secondaryColor) ||
      !isValidHexColor(accentColor)
    ) {
      throw badRequest('Theme colors must be valid 6-digit hex codes (e.g. #a855f7).')
    }

    let sections = existing.sections
    if (Array.isArray(body.sections)) {
      const cleaned = body.sections
        .filter((s) => s && ALLOWED_SECTIONS.has(String(s.id)))
        .map((s, idx) => ({
          id: String(s.id),
          label: sanitizeText(s.label, 30) || String(s.id),
          visible: s.visible !== undefined ? Boolean(s.visible) : true,
          order: Number.isFinite(Number(s.order)) ? Number(s.order) : idx,
        }))
        .sort((a, b) => a.order - b.order)

      if (cleaned.length > 0) {
        sections = cleaned.map((s, idx) => ({ ...s, order: idx }))
      }
    }

    const updatedFields = {
      siteTitle: sanitizeText(body.siteTitle ?? existing.siteTitle, 120),
      logoText: sanitizeText(body.logoText ?? existing.logoText, 12) || 'DT.',
      defaultTheme: body.defaultTheme === 'light' ? 'light' : 'dark',
      primaryColor: primaryColor.trim(),
      secondaryColor: secondaryColor.trim(),
      accentColor: accentColor.trim(),
      fontFamily: ALLOWED_FONTS.includes(body.fontFamily)
        ? body.fontFamily
        : existing.fontFamily,
      borderRadius: ALLOWED_RADII.includes(body.borderRadius)
        ? body.borderRadius
        : existing.borderRadius,
      sectionSpacing: ALLOWED_SPACING.includes(body.sectionSpacing)
        ? body.sectionSpacing
        : existing.sectionSpacing,
      animationsEnabled:
        body.animationsEnabled !== undefined
          ? Boolean(body.animationsEnabled)
          : existing.animationsEnabled,
      sections,
    }

    const updated = await SiteSettings.findOneAndUpdate(
      { singletonKey: 'primary' },
      { $set: updatedFields },
      { new: true, runValidators: true }
    ).lean()

    return res.status(200).json({
      success: true,
      message: 'Site settings updated successfully',
      data: updated,
    })
  } catch (error) {
    next(error)
  }
}

// ---------- File Upload Management ----------

export const uploadAsset = async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, message: 'No file uploaded.' })
    }

    const kind = String(req.query?.type || req.body?.type || 'image').toLowerCase() === 'resume'
      ? 'resume'
      : 'image'

    // Enforce stricter 5MB limit for images
    if (kind === 'image' && req.file.size > 5 * 1024 * 1024) {
      await fs.unlink(req.file.path).catch(() => {})
      return res.status(400).json({
        success: false,
        message: 'Image size must not exceed 5MB.',
      })
    }

    // Verify file header signature matches expected binary type
    const validSignature = await verifyFileMagicBytes(req.file.path, kind)
    if (!validSignature) {
      await fs.unlink(req.file.path).catch(() => {})
      return res.status(400).json({
        success: false,
        message:
          kind === 'resume'
            ? 'Uploaded file does not have a valid PDF signature.'
            : 'Uploaded file does not have a valid JPG, PNG, or WEBP signature.',
      })
    }

    const subFolder = kind === 'resume' ? 'resumes' : 'images'
    const publicUrl = `/uploads/${subFolder}/${req.file.filename}`

    return res.status(201).json({
      success: true,
      message: 'File uploaded successfully',
      data: {
        url: publicUrl,
        fileName: req.file.originalname,
        size: req.file.size,
        mimetype: req.file.mimetype,
      },
    })
  } catch (error) {
    next(error)
  }
}
