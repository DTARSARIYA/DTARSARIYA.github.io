import mongoose from 'mongoose'

const projectSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Project title is required'],
      trim: true,
      maxlength: 120,
    },
    subtitle: {
      type: String,
      trim: true,
      maxlength: 180,
      default: '',
    },
    category: {
      type: String,
      required: true,
      trim: true,
      maxlength: 50,
      default: 'Full Stack',
    },
    filterTags: {
      type: [String],
      default: [],
    },
    role: {
      type: String,
      trim: true,
      maxlength: 100,
      default: '',
    },
    status: {
      type: String,
      trim: true,
      maxlength: 80,
      default: 'Completed',
    },
    description: {
      type: String,
      required: [true, 'Project description is required'],
      trim: true,
      maxlength: 2000,
    },
    highlights: {
      type: [String],
      default: [],
    },
    techStack: {
      type: [String],
      default: [],
    },
    screenshot: {
      type: String,
      trim: true,
      maxlength: 400,
      default: '',
    },
    previewBlueprint: {
      badge: { type: String, trim: true, maxlength: 80, default: 'Project Architecture' },
      lines: { type: [String], default: [] },
    },
    githubUrl: {
      type: String,
      trim: true,
      maxlength: 400,
      default: '',
    },
    liveUrl: {
      type: String,
      trim: true,
      maxlength: 400,
      default: '',
    },
    featured: {
      type: Boolean,
      default: false,
    },
    published: {
      type: Boolean,
      default: true,
    },
    order: {
      type: Number,
      default: 0,
    },
  },
  { timestamps: true }
)

projectSchema.index({ published: 1, featured: -1, order: 1, createdAt: -1 })
projectSchema.index({ category: 1, published: 1 })

const Project = mongoose.model('Project', projectSchema)

export default Project
