import express from 'express'
import {
  getCurrentAdmin,
  loginAdmin,
  logoutAdmin,
} from '../controllers/authController.js'
import { protectAdmin } from '../middleware/authMiddleware.js'
import { loginRateLimiter, verifyCsrf } from '../middleware/securityMiddleware.js'

const router = express.Router()

// Admin Login (rate limited)
router.post('/login', loginRateLimiter, loginAdmin)

// Admin Logout (clears cookies even if JWT expired; protected by CSRF when session cookie is present)
router.post('/logout', (req, res, next) => {
  if (req.cookies?.portfolio_token) {
    return verifyCsrf(req, res, next)
  }
  return next()
}, logoutAdmin)

// Current Admin
router.get('/me', protectAdmin, getCurrentAdmin)

export default router
