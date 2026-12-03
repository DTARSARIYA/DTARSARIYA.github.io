import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import Admin from '../models/admin.js'
import {
  CSRF_COOKIE_NAME,
  generateCsrfToken,
  getCookieBaseOptions,
  setCsrfCookie,
} from '../middleware/securityMiddleware.js'

export const loginAdmin = async (req, res) => {
  try {
    const email = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : ''
    const password = typeof req.body?.password === 'string' ? req.body.password : ''

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Email and password are required',
      })
    }

    if (!process.env.JWT_SECRET) {
      throw new Error('JWT_SECRET is not configured')
    }

    const admin = await Admin.findOne({ email }).select('+password')

    if (!admin) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password',
      })
    }

    const isMatch = await bcrypt.compare(password, admin.password)

    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password',
      })
    }

    const token = jwt.sign(
      { adminId: admin._id },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN || '1d' }
    )

    const csrfToken = generateCsrfToken()

    res.cookie('portfolio_token', token, {
      ...getCookieBaseOptions({ httpOnly: true }),
      maxAge: 24 * 60 * 60 * 1000,
    })
    setCsrfCookie(res, csrfToken)

    return res.status(200).json({
      success: true,
      message: 'Admin login successful',
      csrfToken,
      admin: {
        id: admin._id,
        name: admin.name,
        email: admin.email,
      },
    })
  } catch (error) {
    console.error('Admin Login Error:', error.message)
    return res.status(500).json({
      success: false,
      message: 'Internal server error',
    })
  }
}

export const logoutAdmin = (req, res) => {
  res.clearCookie('portfolio_token', getCookieBaseOptions({ httpOnly: true }))
  res.clearCookie(CSRF_COOKIE_NAME, getCookieBaseOptions({ httpOnly: false }))

  return res.status(200).json({
    success: true,
    message: 'Admin logged out successfully',
  })
}

export const getCurrentAdmin = (req, res) => {
  let csrfToken = req.cookies?.[CSRF_COOKIE_NAME]
  if (!csrfToken) {
    csrfToken = generateCsrfToken()
    setCsrfCookie(res, csrfToken)
  }

  return res.status(200).json({
    success: true,
    csrfToken,
    admin: {
      id: req.admin._id,
      name: req.admin.name,
      email: req.admin.email,
    },
  })
}
