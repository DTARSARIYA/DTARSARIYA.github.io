
import jwt from 'jsonwebtoken'
import Admin from '../models/admin.js'

export const protectAdmin = async (req, res, next) => {
  try {
    const token = req.cookies?.portfolio_token

    if (!token) {
      return res.status(401).json({
        success: false,
        message: 'Authentication required',
      })
    }

    const decoded = jwt.verify(
      token,
      process.env.JWT_SECRET
    )

    const admin = await Admin.findById(decoded.adminId)

    if (!admin) {
      return res.status(401).json({
        success: false,
        message: 'Admin account not found',
      })
    }

    req.admin = admin

    next()
  } catch (error) {
    return res.status(401).json({
      success: false,
      message: 'Invalid or expired session',
    })
  }
}
