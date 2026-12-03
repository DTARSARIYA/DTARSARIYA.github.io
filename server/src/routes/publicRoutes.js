import express from 'express'
import {
  getPortfolio,
  getPublicExperience,
  getPublicProjects,
  getPublicSkills,
  submitContactMessage,
} from '../controllers/publicController.js'
import { contactRateLimiter } from '../middleware/securityMiddleware.js'

const router = express.Router()

router.get('/portfolio', getPortfolio)
router.get('/projects', getPublicProjects)
router.get('/skills', getPublicSkills)
router.get('/experience', getPublicExperience)
router.post('/contact', contactRateLimiter, submitContactMessage)

export default router
