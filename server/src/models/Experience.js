import mongoose from 'mongoose'

const experienceSchema = new mongoose.Schema(
  {
    role: {
      type: String,
      required: [true, 'Role title is required'],
      trim: true,
      maxlength: 120,
    },
    company: {
      type: String,
      required: [true, 'Company name is required'],
      trim: true,
      maxlength: 120,
    },
    companyUrl: {
      type: String,
      trim: true,
      maxlength: 300,
      default: '',
    },
    startDate: {
      type: String,
      required: [true, 'Start date is required'],
      trim: true,
      maxlength: 60,
    },
    endDate: {
      type: String,
      trim: true,
      maxlength: 60,
      default: '',
    },
    duration: {
      type: String,
      trim: true,
      maxlength: 60,
      default: '',
    },
    type: {
      type: String,
      trim: true,
      maxlength: 60,
      default: 'Internship',
    },
    location: {
      type: String,
      trim: true,
      maxlength: 120,
      default: '',
    },
    current: {
      type: Boolean,
      default: false,
    },
    description: {
      type: String,
      required: [true, 'Description is required'],
      trim: true,
      maxlength: 1200,
    },
    focusAreas: {
      type: [String],
      default: [],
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

experienceSchema.index({ published: 1, order: 1, createdAt: -1 })

const Experience = mongoose.model('Experience', experienceSchema)

export default Experience
