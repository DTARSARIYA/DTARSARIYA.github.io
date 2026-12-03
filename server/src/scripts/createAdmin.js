import dotenv from 'dotenv'
import mongoose from 'mongoose'
import bcrypt from 'bcryptjs'

import connectDB from '../config/db.js'
import Admin from '../models/admin.js'

dotenv.config()

const createAdmin = async () => {
  try {
    const { ADMIN_NAME, ADMIN_EMAIL, ADMIN_PASSWORD } = process.env

    if (!ADMIN_NAME || !ADMIN_EMAIL || !ADMIN_PASSWORD) {
      throw new Error('Please provide all Admin details in .env')
    }

    if (ADMIN_PASSWORD.length < 6) {
      throw new Error('Admin password must be at least 6 characters long')
    }

    await connectDB()

    const totalAdmins = await Admin.countDocuments()
    if (totalAdmins > 0) {
      console.log('Single Admin account already exists! Skipping creation.')
      return
    }

    const hashedPassword = await bcrypt.hash(ADMIN_PASSWORD, 12)

    await Admin.create({
      name: ADMIN_NAME.trim(),
      email: ADMIN_EMAIL.trim().toLowerCase(),
      password: hashedPassword,
    })

    console.log('Admin account created successfully!')
  } catch (error) {
    console.error('Admin creation failed:', error.message)
    process.exitCode = 1
  } finally {
    await mongoose.disconnect()
  }
}

createAdmin()
