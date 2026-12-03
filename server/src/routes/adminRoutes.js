import express from 'express'
import { protectAdmin } from '../middleware/authMiddleware.js'
import { verifyCsrf } from '../middleware/securityMiddleware.js'
import { uploadSingleFile } from '../middleware/uploadMiddleware.js'
import {
  deleteMessage,
  educationHandlers,
  experienceHandlers,
  getAdminProfile,
  getAdminSettings,
  getDashboardStats,
  listMessages,
  projectHandlers,
  skillHandlers,
  toggleMessageRead,
  updateAdminProfile,
  updateAdminSettings,
  uploadAsset,
} from '../controllers/adminController.js'

const router = express.Router()

// Every Admin route requires authenticated JWT cookie + CSRF verification on writes
router.use(protectAdmin, verifyCsrf)

router.get('/dashboard', getDashboardStats)

router.get('/profile', getAdminProfile)
router.put('/profile', updateAdminProfile)

router.get('/education', educationHandlers.list)
router.post('/education', educationHandlers.create)
router.put('/education/:id', educationHandlers.update)
router.delete('/education/:id', educationHandlers.remove)

router.get('/projects', projectHandlers.list)
router.post('/projects', projectHandlers.create)
router.put('/projects/:id', projectHandlers.update)
router.delete('/projects/:id', projectHandlers.remove)

router.get('/skills', skillHandlers.list)
router.post('/skills', skillHandlers.create)
router.put('/skills/:id', skillHandlers.update)
router.delete('/skills/:id', skillHandlers.remove)

router.get('/experience', experienceHandlers.list)
router.post('/experience', experienceHandlers.create)
router.put('/experience/:id', experienceHandlers.update)
router.delete('/experience/:id', experienceHandlers.remove)

router.get('/messages', listMessages)
router.patch('/messages/:id', toggleMessageRead)
router.delete('/messages/:id', deleteMessage)

router.get('/settings', getAdminSettings)
router.put('/settings', updateAdminSettings)

router.post('/upload', uploadSingleFile, uploadAsset)

export default router
