import Profile from '../models/Profile.js'
import Education from '../models/Education.js'
import Project from '../models/Project.js'
import Skill from '../models/Skill.js'
import Experience from '../models/Experience.js'
import SiteSettings from '../models/SiteSettings.js'
import ContactMessage from '../models/ContactMessage.js'
import { isValidEmail, sanitizeText } from '../utils/validators.js'

const SKILL_CATEGORY_SUBTITLES = {
  Frontend: 'Responsive interfaces, component architecture & modern styling',
  Backend: 'Server setup, routing, authentication & API design',
  Database: 'Data modeling, persistence & query fundamentals',
  Tools: 'Version control, daily workflow & core programming languages',
}

export const groupSkillsByCategory = (skills) => {
  const map = new Map()
  for (const skill of skills) {
    const catName = skill.category || 'Other'
    if (!map.has(catName)) {
      map.set(catName, {
        id: catName.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
        title: catName,
        subtitle: SKILL_CATEGORY_SUBTITLES[catName] || `${catName} technologies & tools`,
        skills: [],
      })
    }
    map.get(catName).skills.push(skill)
  }
  return Array.from(map.values())
}

export const getPortfolio = async (req, res, next) => {
  try {
    const [profile, education, projects, skills, experience, settings] =
      await Promise.all([
        Profile.findOne({ singletonKey: 'primary' }).lean(),
        Education.find({ published: true }).sort({ order: 1, createdAt: 1 }).lean(),
        Project.find({ published: true }).sort({ order: 1, featured: -1, createdAt: -1 }).lean(),
        Skill.find({ published: true }).sort({ order: 1, createdAt: 1 }).lean(),
        Experience.find({ published: true }).sort({ order: 1, createdAt: -1 }).lean(),
        SiteSettings.findOne({ singletonKey: 'primary' }).lean(),
      ])

    return res.status(200).json({
      success: true,
      data: {
        profile,
        education,
        projects,
        skills,
        skillCategories: groupSkillsByCategory(skills),
        experience,
        settings,
      },
    })
  } catch (error) {
    next(error)
  }
}

export const getPublicProjects = async (req, res, next) => {
  try {
    const filter = { published: true }
    if (req.query.category && req.query.category !== 'All') {
      filter.$or = [
        { category: String(req.query.category) },
        { filterTags: String(req.query.category) },
      ]
    }
    if (req.query.featured === 'true') {
      filter.featured = true
    }

    const projects = await Project.find(filter)
      .sort({ order: 1, featured: -1, createdAt: -1 })
      .lean()

    return res.status(200).json({
      success: true,
      data: projects,
    })
  } catch (error) {
    next(error)
  }
}

export const getPublicSkills = async (req, res, next) => {
  try {
    const skills = await Skill.find({ published: true })
      .sort({ order: 1, createdAt: 1 })
      .lean()

    return res.status(200).json({
      success: true,
      data: {
        skills,
        categories: groupSkillsByCategory(skills),
      },
    })
  } catch (error) {
    next(error)
  }
}

export const getPublicExperience = async (req, res, next) => {
  try {
    const experience = await Experience.find({ published: true })
      .sort({ order: 1, createdAt: -1 })
      .lean()

    return res.status(200).json({
      success: true,
      data: experience,
    })
  } catch (error) {
    next(error)
  }
}

export const submitContactMessage = async (req, res, next) => {
  try {
    const name = sanitizeText(req.body?.name, 100)
    const email = sanitizeText(req.body?.email, 140).toLowerCase()
    const subject = sanitizeText(req.body?.subject, 180)
    const message = sanitizeText(req.body?.message, 4000)

    if (name.length < 2) {
      return res.status(400).json({ success: false, message: 'Name must be at least 2 characters.' })
    }
    if (!isValidEmail(email)) {
      return res.status(400).json({ success: false, message: 'Please provide a valid email address.' })
    }
    if (subject.length < 3) {
      return res.status(400).json({ success: false, message: 'Subject must be at least 3 characters.' })
    }
    if (message.length < 10) {
      return res.status(400).json({ success: false, message: 'Message must be at least 10 characters.' })
    }

    const created = await ContactMessage.create({
      name,
      email,
      subject,
      message,
      read: false,
    })

    return res.status(201).json({
      success: true,
      message: 'Thank you! Your message has been received.',
      data: { id: created._id, createdAt: created.createdAt },
    })
  } catch (error) {
    next(error)
  }
}
