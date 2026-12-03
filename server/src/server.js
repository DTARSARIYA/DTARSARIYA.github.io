import express from 'express'
import dotenv from 'dotenv'
import cors from 'cors'
import cookieParser from 'cookie-parser'
import mongoose from 'mongoose'

import connectDB from './config/db.js'
import authRoutes from './routes/authRoutes.js'
import publicRoutes from './routes/publicRoutes.js'
import adminRoutes from './routes/adminRoutes.js'
import { getAllowedOrigins, securityHeaders } from './middleware/securityMiddleware.js'
import { UPLOAD_ROOT } from './middleware/uploadMiddleware.js'
import { ensureInitialAdmin, seedPortfolioIfEmpty } from './utils/seedPortfolio.js'

// Load environment variables
dotenv.config()

const app = express()
app.set('trust proxy', 1)

// Security & CORS Middleware
app.use(securityHeaders)

const allowedOrigins = getAllowedOrigins()
app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin || allowedOrigins.has(origin.replace(/\/$/, ''))) {
        return callback(null, true)
      }
      const err = new Error('Origin not allowed by CORS')
      err.statusCode = 403
      return callback(err)
    },
    credentials: true,
  })
)

app.use(express.json({ limit: '1mb' }))
app.use(cookieParser())

// Serve uploaded profile/project images and resume PDFs safely
app.use(
  '/uploads',
  express.static(UPLOAD_ROOT, {
    setHeaders: (res) => {
      res.setHeader('X-Content-Type-Options', 'nosniff')
    },
  })
)

// Health Check API
app.get('/api/health', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Portfolio Backend is running!',
    database: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected',
    environment: process.env.NODE_ENV || 'development',
  })
})

// API Routes
app.use('/api/auth', authRoutes)
app.use('/api', publicRoutes)
app.use('/api/admin', adminRoutes)

// Central Safe Error Handler
app.use((err, req, res, next) => {
  if (err?.code === 'LIMIT_FILE_SIZE') {
    return res.status(400).json({
      success: false,
      message: 'Uploaded file exceeds maximum allowed size (10MB PDF / 5MB image).',
    })
  }

  const statusCode = err?.statusCode || 500
  const message =
    statusCode >= 500 && process.env.NODE_ENV === 'production'
      ? 'Internal server error'
      : err?.message || 'Internal server error'

  if (statusCode >= 500) {
    console.error('Server Error:', err?.message)
  }

  return res.status(statusCode).json({
    success: false,
    message,
  })
})

// Start Server
const PORT = process.env.PORT || 5000

const startServer = async () => {
  try {
    await connectDB()
    await ensureInitialAdmin()
    await seedPortfolioIfEmpty()

    app.listen(PORT, () => {
      console.log(`Server running on http://localhost:${PORT}`)
    })
  } catch (error) {
    console.error('Server startup failed:', error.message)
    process.exit(1)
  }
}

startServer()
