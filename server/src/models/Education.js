import mongoose from 'mongoose'

const educationSchema = new mongoose.Schema(
  {
    degree: {
      type: String,
      required: [true, 'Degree or qualification is required'],
      trim: true,
      maxlength: 140,
    },
    institution: {
      type: String,
      required: [true, 'Institution name is required'],
      trim: true,
      maxlength: 180,
    },
    location: {
      type: String,
      trim: true,
      maxlength: 120,
      default: '',
    },
    period: {
      type: String,
      required: [true, 'Period is required'],
      trim: true,
      maxlength: 60,
    },
    score: {
      type: String,
      trim: true,
      maxlength: 60,
      default: '',
    },
    description: {
      type: String,
      trim: true,
      maxlength: 500,
      default: '',
    },
    order: {
      type: Number,
      default: 0,
    },
    published: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true }
)

educationSchema.index({ published: 1, order: 1, createdAt: 1 })

const Education = mongoose.model('Education', educationSchema)

export default Education
